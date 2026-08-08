const express = require('express');
const router = express.Router();
const store = require('../db/store');
const { authenticate } = require('../middleware/auth');

// GET /api/alerts — alerts relevant to the logged-in user
router.get('/', authenticate, (req, res) => {
  let alerts = store.all('alerts');
  if (req.user.role === 'patient') {
    alerts = alerts.filter(a => a.userId === req.user.id);
  } else if (req.user.role === 'ambulance') {
    alerts = alerts.filter(a => a.type === 'new_referral');
  }
  // doctors/health_workers/admin see all (dashboard-wide visibility)
  alerts = alerts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 100);
  res.json({ alerts });
});

// PUT /api/alerts/:id/read — mark alert as read
router.put('/:id/read', authenticate, (req, res) => {
  const updated = store.update('alerts', req.params.id, { read: true });
  if (!updated) return res.status(404).json({ error: 'Alert not found.' });
  res.json({ alert: updated });
});

module.exports = router;
