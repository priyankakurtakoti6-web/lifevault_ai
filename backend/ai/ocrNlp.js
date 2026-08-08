// ============================================================
// AI & INTELLIGENCE LAYER — OCR & NLP Engine
// Extracts text from uploaded prescription/report images (base64)
// and explains lab results in plain language. In this prototype,
// OCR text extraction is stubbed (no external OCR dependency) —
// the interface (extractText/explainReport) is production-ready
// to be wired to Tesseract.js or a cloud OCR API.
// ============================================================

function extractText(base64ImageOrText) {
  // Stub: in production this calls Tesseract.js / cloud OCR API.
  // Here we accept either raw text (already typed) or a placeholder
  // for an image upload, and return a structured "extraction".
  if (!base64ImageOrText) {
    return { success: false, text: '', message: 'No document provided.' };
  }
  const looksLikeImage = base64ImageOrText.startsWith('data:image');
  if (looksLikeImage) {
    return {
      success: true,
      text: '(OCR stub) Document received. Connect Tesseract.js or a cloud OCR API here to extract real text from the uploaded image.',
      message: 'OCR extraction stubbed for prototype — image received successfully.'
    };
  }
  return { success: true, text: base64ImageOrText, message: 'Text processed directly (no OCR needed).' };
}

// Simple plain-language explainer for common lab result keywords
const EXPLANATIONS = [
  { key: 'hemoglobin', low: 'Low hemoglobin may indicate anemia — consider iron-rich diet and consult a doctor.', high: 'High hemoglobin is uncommon — consult a doctor for evaluation.' },
  { key: 'blood sugar', low: 'Low blood sugar (hypoglycemia) — eat something sugary and monitor.', high: 'High blood sugar may indicate diabetes or poor control — consult a doctor.' },
  { key: 'blood pressure', low: 'Low blood pressure — stay hydrated, avoid sudden standing.', high: 'High blood pressure (hypertension) — reduce salt intake and consult a doctor.' },
  { key: 'wbc', low: 'Low white blood cell count may indicate weakened immunity.', high: 'High white blood cell count may indicate infection.' },
  { key: 'platelet', low: 'Low platelet count needs medical attention, especially with fever (e.g. dengue).', high: 'High platelet count — consult a doctor for evaluation.' }
];

function explainReport(text) {
  const t = (text || '').toLowerCase();
  const findings = [];
  EXPLANATIONS.forEach(e => {
    if (t.includes(e.key)) {
      if (t.includes('low')) findings.push({ parameter: e.key, explanation: e.low });
      else if (t.includes('high')) findings.push({ parameter: e.key, explanation: e.high });
      else findings.push({ parameter: e.key, explanation: `Report mentions ${e.key} — consult a health worker to interpret the exact value.` });
    }
  });
  if (findings.length === 0) {
    return { findings: [], summary: 'Could not identify specific lab parameters. Please share the report with a health worker for full interpretation.' };
  }
  return { findings, summary: `Explained ${findings.length} parameter(s) found in the report in plain language.` };
}

module.exports = { extractText, explainReport };
