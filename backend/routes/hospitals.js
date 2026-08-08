const express = require('express');
const router = express.Router();
const store = require('../db/store');
const { genId, nowISO } = require('../utils/helpers');
const { authenticate, authorize } = require('../middleware/auth');
const hospitalAI = require('../ai/hospitalRecommendation');
const { fetchNearbyOSMHospitals } = require('../ai/nearbyHospitals');

// GET /api/hospitals — list all (with optional bed-availability filter)
router.get('/', (req, res) => {
  const hospitals = store.all('hospitals');
  res.json({ hospitals });
});

// GET /api/hospitals/:id
router.get('/:id', (req, res) => {
  const hospital = store.findById('hospitals', req.params.id);
  if (!hospital) return res.status(404).json({ error: 'Hospital not found.' });
  res.json({ hospital });
});

// POST /api/hospitals/recommend — AI-based recommendation for a given case.
// Merges this system's registered hospitals (live bed data, referral
// routing) with real, live nearby hospitals/clinics from OpenStreetMap
// (broad real-world coverage), ranked together by distance/specialty/risk.
router.post('/recommend', authenticate, async (req, res) => {
  const { location, systemsInvolved = [], riskLevel = 'Low', limit = 5 } = req.body;
  const registeredHospitals = store.all('hospitals').map(h => ({ ...h, isRegistered: true }));
  const liveHospitals = location
    ? await fetchNearbyOSMHospitals(location.lat, location.lng, { radiusMeters: 20000, limit: 10 })
    : [];
  const results = hospitalAI.recommend({
    hospitals: [...registeredHospitals, ...liveHospitals],
    patientLocation: location, systemsInvolved, riskLevel, limit
  });
  res.json({ recommendations: results });
});

// POST /api/hospitals — register a new hospital (doctor/admin)
router.post('/', authenticate, authorize('doctor', 'admin'), (req, res) => {
  const { name, tier, specialties, lat, lng, bedsAvailable, totalBeds, hasICU, hasEmergency, phone, address } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required.' });
  const hospital = {
    id: genId('hosp'),
    name, tier: tier || 'PHC',
    specialties: specialties || ['general'],
    lat: lat ?? null, lng: lng ?? null,
    bedsAvailable: bedsAvailable ?? 0,
    totalBeds: totalBeds ?? bedsAvailable ?? 0,
    hasICU: !!hasICU, hasEmergency: !!hasEmergency,
    phone: phone || '', address: address || '',
    createdAt: nowISO()
  };
  store.insert('hospitals', hospital);
  res.status(201).json({ hospital });
});

// PUT /api/hospitals/:id — update bed availability etc. (doctor/admin at that hospital)
router.put('/:id', authenticate, authorize('doctor', 'admin'), (req, res) => {
  const updated = store.update('hospitals', req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Hospital not found.' });
  res.json({ hospital: updated });
});

module.exports = router;
