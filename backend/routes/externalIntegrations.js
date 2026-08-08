const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// These are lightweight, clearly-labeled stubs standing in for the
// EXTERNAL INTEGRATIONS layer of the architecture diagram, with a
// production-ready interface for real providers to be swapped in later.

// GET /api/integrations/gps/geocode?place=... — GPS & Mapping Services stub
router.get('/gps/geocode', (req, res) => {
  const { place } = req.query;
  res.json({
    stub: true,
    message: 'Connect Google Maps / OpenStreetMap Nominatim API here.',
    query: place || null,
    exampleResult: { lat: 12.9716, lng: 77.5946, label: place || 'Example Location' }
  });
});

// GET /api/integrations/his/patient/:externalId — Hospital Information Systems stub
router.get('/his/patient/:externalId', authenticate, (req, res) => {
  res.json({
    stub: true,
    message: 'Connect real Hospital Information System (HIS) API here (HL7/FHIR).',
    externalId: req.params.externalId
  });
});

// POST /api/integrations/notify/sms — SMS / WhatsApp Gateway stub
router.post('/notify/sms', authenticate, (req, res) => {
  const { to, message } = req.body;
  if (!to || !message) return res.status(400).json({ error: 'to and message are required.' });
  console.log(`[SMS/WhatsApp STUB] To: ${to} | Message: ${message}`);
  res.json({ stub: true, sent: true, message: 'Connect Twilio / WhatsApp Business API here.', to, body: message });
});

// POST /api/integrations/payment/charge — Payment Gateway stub
router.post('/payment/charge', authenticate, (req, res) => {
  const { amount, purpose } = req.body;
  if (!amount) return res.status(400).json({ error: 'amount is required.' });
  res.json({
    stub: true,
    message: 'Connect Razorpay / Stripe / UPI gateway here.',
    transactionId: `txn_stub_${Date.now()}`,
    amount, purpose: purpose || 'Consultation fee', status: 'success'
  });
});

module.exports = router;
