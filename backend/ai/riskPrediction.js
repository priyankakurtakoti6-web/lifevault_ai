// ============================================================
// AI & INTELLIGENCE LAYER — Risk Prediction Model
// Weighted rule-based scoring engine combining NLP symptom
// output with vitals + patient factors (age, pregnancy, chronic
// conditions) to output a Low / Medium / High risk score and
// urgency detection, with a human-readable rationale.
// ============================================================

function scoreVitals(vitals = {}) {
  let score = 0;
  const notes = [];
  const { temperature, systolicBP, diastolicBP, pulse, spo2, age } = vitals;

  if (typeof temperature === 'number') {
    if (temperature >= 40) { score += 6; notes.push('Very high temperature (>=40°C)'); }
    else if (temperature >= 38.5) { score += 3; notes.push('High fever (>=38.5°C)'); }
  }
  if (typeof spo2 === 'number') {
    if (spo2 < 90) { score += 9; notes.push('Critically low oxygen saturation (<90%)'); }
    else if (spo2 < 94) { score += 5; notes.push('Low oxygen saturation (<94%)'); }
  }
  if (typeof systolicBP === 'number') {
    if (systolicBP >= 180 || systolicBP < 90) { score += 6; notes.push('Abnormal blood pressure'); }
  }
  if (typeof pulse === 'number') {
    if (pulse > 130 || pulse < 45) { score += 6; notes.push('Abnormal pulse rate'); }
  }
  if (typeof age === 'number') {
    if (age >= 65 || age <= 2) { score += 3; notes.push('High-risk age group'); }
  }
  return { score, notes };
}

function predictRisk({ symptomResult, vitals = {}, patientFactors = {} }) {
  let score = symptomResult.maxWeight || 0;
  const rationale = [`Symptom severity weight: ${symptomResult.maxWeight || 0}/10`];

  const vitalsScore = scoreVitals(vitals);
  score += vitalsScore.score;
  rationale.push(...vitalsScore.notes);

  if (symptomResult.anyUrgent) {
    score += 4;
    rationale.push('One or more symptoms flagged as urgent by NLP engine');
  }
  if (patientFactors.pregnant) {
    score += 2;
    rationale.push('Patient is pregnant — added caution weighting');
  }
  if (patientFactors.chronicConditions && patientFactors.chronicConditions.length) {
    score += 2;
    rationale.push(`Existing chronic condition(s): ${patientFactors.chronicConditions.join(', ')}`);
  }
  if (symptomResult.systemsInvolved && symptomResult.systemsInvolved.length > 1) {
    score += 1;
    rationale.push('Multiple body systems involved');
  }

  let level = 'Low';
  if (score >= 14 || symptomResult.anyUrgent) level = 'High';
  else if (score >= 7) level = 'Medium';

  const urgentAction = level === 'High'
    ? 'Immediate referral to nearest hospital / emergency services recommended. Consider ambulance dispatch.'
    : level === 'Medium'
      ? 'Visit PHC or health worker within 24 hours for evaluation.'
      : 'Home care / monitoring advised. Consult health worker if symptoms worsen.';

  return {
    riskLevel: level,
    riskScore: score,
    rationale,
    recommendedAction: urgentAction,
    generatedAt: new Date().toISOString()
  };
}

module.exports = { predictRisk, scoreVitals };
