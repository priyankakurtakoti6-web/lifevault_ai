const express = require('express');
const router = express.Router();
const store = require('../db/store');
const { genId, nowISO } = require('../utils/helpers');
const { authenticate } = require('../middleware/auth');
const symptomAI = require('../ai/symptomAnalysis');
const riskAI = require('../ai/riskPrediction');
const hospitalAI = require('../ai/hospitalRecommendation');
const voiceAI = require('../ai/voiceAssistant');
const { fetchNearbyOSMHospitals } = require('../ai/nearbyHospitals');

// POST /api/symptoms/analyze  — full AI triage pipeline
router.post('/analyze', authenticate, async (req, res) => {
  try {
    const { text, language = 'en', vitals = {}, patientFactors = {}, location } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Symptom text is required.' });

    const symptomResult = symptomAI.analyze(text, language);
    const riskResult = riskAI.predictRisk({ symptomResult, vitals, patientFactors });
    const voiceReply = voiceAI.buildVoiceReply({ symptomResult, riskResult, language });

    let hospitalSuggestions = [];
    if (symptomResult.recognized) {
      const registeredHospitals = store.all('hospitals').map(h => ({ ...h, isRegistered: true }));
      // Bring in real, live nearby hospitals from OpenStreetMap so
      // suggestions aren't limited to this system's small registered
      // directory. Bounded by its own timeout, so a slow/offline network
      // never delays the triage response — it just falls back to the
      // registered list alone.
      const liveHospitals = location
        ? await fetchNearbyOSMHospitals(location.lat, location.lng, { radiusMeters: 20000, limit: 8 })
        : [];
      hospitalSuggestions = hospitalAI.recommend({
        hospitals: [...registeredHospitals, ...liveHospitals],
        patientLocation: location,
        systemsInvolved: symptomResult.systemsInvolved,
        riskLevel: riskResult.riskLevel,
        limit: 3
      });
    }

    const record = {
      id: genId('triage'),
      userId: req.user.id,
      inputText: text,
      language,
      symptomResult,
      riskResult,
      vitals,
      patientFactors,
      hospitalSuggestions: hospitalSuggestions.map(h => ({
        id: h.id, name: h.name, matchScore: h.matchScore, distanceKm: h.distanceKm,
        isRegistered: !!h.isRegistered, phone: h.phone, address: h.address
      })),
      createdAt: nowISO()
    };
    store.insert('healthRecords', { ...record, type: 'triage' });

    // Auto-generate alert for High risk
    if (riskResult.riskLevel === 'High') {
      store.insert('alerts', {
        id: genId('alert'),
        type: 'high_risk_triage',
        userId: req.user.id,
        message: `High-risk triage for patient ${req.user.name}: ${symptomResult.summary}`,
        severity: 'High',
        read: false,
        createdAt: nowISO()
      });
    }

    res.json({ symptomResult, riskResult, voiceReply, hospitalSuggestions, recordId: record.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Symptom analysis failed.' });
  }
});

// GET /api/symptoms/history — patient's own triage history
router.get('/history', authenticate, (req, res) => {
  const records = store.find('healthRecords', r => r.userId === req.user.id && r.type === 'triage')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ records });
});

module.exports = router;
