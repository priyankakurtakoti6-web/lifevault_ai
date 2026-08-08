const express = require('express');
const router = express.Router();
const store = require('../db/store');
const { genId, nowISO } = require('../utils/helpers');
const { authenticate, authorize } = require('../middleware/auth');
const ocrAI = require('../ai/ocrNlp');

// GET /api/records — list own records (or, for health worker/doctor, records of a specified patient)
router.get('/', authenticate, (req, res) => {
  const { patientId } = req.query;
  let targetId = req.user.id;
  if (patientId && ['health_worker', 'doctor', 'admin'].includes(req.user.role)) {
    targetId = patientId;
  }
  const records = store.find('healthRecords', r => r.userId === targetId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ records });
});

// POST /api/records — add a record: report, prescription, vaccination
router.post('/', authenticate, (req, res) => {
  const { type, title, description, documentText, patientId } = req.body;
  if (!type || !title) return res.status(400).json({ error: 'type and title are required.' });
  const allowedTypes = ['report', 'prescription', 'vaccination', 'note'];
  if (!allowedTypes.includes(type)) return res.status(400).json({ error: `type must be one of: ${allowedTypes.join(', ')}` });

  const ownerId = (patientId && ['health_worker', 'doctor', 'admin'].includes(req.user.role)) ? patientId : req.user.id;

  const record = {
    id: genId('rec'),
    userId: ownerId,
    type, title,
    description: description || '',
    documentText: documentText || '',
    addedBy: req.user.id,
    addedByRole: req.user.role,
    createdAt: nowISO()
  };
  store.insert('healthRecords', record);
  res.status(201).json({ record });
});

// POST /api/records/ocr — extract & explain a report using OCR/NLP engine
router.post('/ocr', authenticate, (req, res) => {
  const { documentText } = req.body;
  const extraction = ocrAI.extractText(documentText);
  const explanation = ocrAI.explainReport(extraction.text);
  res.json({ extraction, explanation });
});

// DELETE /api/records/:id
router.delete('/:id', authenticate, (req, res) => {
  const record = store.findById('healthRecords', req.params.id);
  if (!record) return res.status(404).json({ error: 'Record not found.' });
  if (record.userId !== req.user.id && !['health_worker', 'doctor', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Not authorized to delete this record.' });
  }
  store.remove('healthRecords', req.params.id);
  res.json({ success: true });
});

module.exports = router;
