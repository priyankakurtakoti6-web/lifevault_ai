const express = require('express');
const router = express.Router();
const store = require('../db/store');
const { genId, nowISO } = require('../utils/helpers');
const { authenticate, authorize } = require('../middleware/auth');

// POST /api/referrals — create a referral (health worker / doctor / patient self-referral)
router.post('/', authenticate, (req, res) => {
  const { patientId, hospitalId, reason, riskLevel, triageRecordId, needsAmbulance } = req.body;
  const hospital = store.findById('hospitals', hospitalId);
  if (!hospital) return res.status(404).json({ error: 'Hospital not found.' });

  const referral = {
    id: genId('ref'),
    patientId: patientId || req.user.id,
    hospitalId,
    hospitalName: hospital.name,
    reason: reason || '',
    riskLevel: riskLevel || 'Low',
    triageRecordId: triageRecordId || null,
    needsAmbulance: !!needsAmbulance,
    status: 'Pending', // Pending -> Accepted -> In Transit -> Admitted -> Completed / Cancelled
    createdBy: req.user.id,
    createdByRole: req.user.role,
    createdAt: nowISO()
  };
  store.insert('referrals', referral);

  store.insert('alerts', {
    id: genId('alert'),
    type: 'new_referral',
    userId: patientId || req.user.id,
    hospitalId,
    message: `New ${referral.riskLevel} risk referral to ${hospital.name}${needsAmbulance ? ' (Ambulance requested)' : ''}`,
    severity: referral.riskLevel,
    read: false,
    createdAt: nowISO()
  });

  res.status(201).json({ referral });
});

// GET /api/referrals — dashboard listing (filterable by hospitalId, status, patientId)
router.get('/', authenticate, (req, res) => {
  const { hospitalId, status, patientId } = req.query;
  let referrals = store.all('referrals');
  if (hospitalId) referrals = referrals.filter(r => r.hospitalId === hospitalId);
  if (status) referrals = referrals.filter(r => r.status === status);
  if (patientId) referrals = referrals.filter(r => r.patientId === patientId);
  if (req.user.role === 'patient') referrals = referrals.filter(r => r.patientId === req.user.id);
  if (req.user.role === 'ambulance') referrals = referrals.filter(r => r.needsAmbulance);

  referrals = referrals.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ referrals });
});

// PUT /api/referrals/:id/status — update status (doctor/hospital/ambulance staff)
router.put('/:id/status', authenticate, authorize('doctor', 'admin', 'ambulance', 'health_worker'), (req, res) => {
  const { status } = req.body;
  const valid = ['Pending', 'Accepted', 'In Transit', 'Admitted', 'Completed', 'Cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: `status must be one of: ${valid.join(', ')}` });
  const updated = store.update('referrals', req.params.id, { status });
  if (!updated) return res.status(404).json({ error: 'Referral not found.' });

  store.insert('alerts', {
    id: genId('alert'),
    type: 'referral_status_update',
    userId: updated.patientId,
    hospitalId: updated.hospitalId,
    message: `Referral to ${updated.hospitalName} is now: ${status}`,
    severity: 'Info',
    read: false,
    createdAt: nowISO()
  });

  res.json({ referral: updated });
});

module.exports = router;
