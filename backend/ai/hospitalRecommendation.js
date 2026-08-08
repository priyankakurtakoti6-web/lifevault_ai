// ============================================================
// AI & INTELLIGENCE LAYER — Hospital Recommendation Engine
// Location-based + specialty + real-time bed availability
// scoring engine that ranks hospitals for a given triage case.
// ============================================================
const { haversineKm } = require('../utils/helpers');

// Map symptom "system" -> hospital specialty tags that should match
const SYSTEM_TO_SPECIALTY = {
  Cardiac: ['cardiology', 'general', 'multi-specialty'],
  Respiratory: ['pulmonology', 'general', 'multi-specialty'],
  Neurological: ['neurology', 'general', 'multi-specialty'],
  Trauma: ['trauma', 'orthopedics', 'general', 'multi-specialty'],
  Infectious: ['general', 'multi-specialty'],
  Gastrointestinal: ['gastroenterology', 'general', 'multi-specialty'],
  Obstetric: ['obstetrics', 'gynecology', 'multi-specialty'],
  Endocrine: ['general', 'multi-specialty'],
  Dermatological: ['general', 'multi-specialty'],
  General: ['general', 'multi-specialty']
};

function recommend({ hospitals, patientLocation, systemsInvolved = [], riskLevel = 'Low', limit = 5 }) {
  const neededSpecialties = new Set();
  systemsInvolved.forEach(sys => {
    (SYSTEM_TO_SPECIALTY[sys] || ['general']).forEach(s => neededSpecialties.add(s));
  });
  if (neededSpecialties.size === 0) neededSpecialties.add('general');

  const scored = hospitals.map(h => {
    let score = 0;
    const reasons = [];

    // Distance factor
    let distanceKm = null;
    if (patientLocation && typeof patientLocation.lat === 'number' && typeof h.lat === 'number') {
      distanceKm = haversineKm(patientLocation.lat, patientLocation.lng, h.lat, h.lng);
      const distScore = Math.max(0, 20 - distanceKm); // closer = higher score, caps around 20km
      score += distScore;
      reasons.push(`${distanceKm.toFixed(1)} km away`);
    }

    // Specialty match
    const specialtyMatches = (h.specialties || []).filter(sp => neededSpecialties.has(sp));
    if (specialtyMatches.length > 0) {
      score += specialtyMatches.length * 8;
      reasons.push(`Matches specialty: ${specialtyMatches.join(', ')}`);
    }

    // Bed availability. `null` means "unknown" (e.g. a live OpenStreetMap
    // result with no published bed data) and is scored neutrally — it must
    // not be penalized the same as a registered hospital that actively
    // reports zero free beds.
    const bedsAvailable = h.bedsAvailable;
    if (bedsAvailable === null || bedsAvailable === undefined) {
      reasons.push('Live bed availability not published — call ahead to confirm');
    } else if (bedsAvailable > 0) {
      score += Math.min(bedsAvailable, 10);
      reasons.push(`${bedsAvailable} beds available`);
    } else {
      score -= 15;
      reasons.push('No beds currently available');
    }

    // Emergency / ICU readiness for high risk cases
    if (riskLevel === 'High') {
      if (h.hasICU) { score += 10; reasons.push('Has ICU'); }
      if (h.hasEmergency) { score += 8; reasons.push('24x7 Emergency services'); }
    }

    // Facility tier
    if (h.tier === 'District Hospital' || h.tier === 'Tertiary Care') {
      score += riskLevel === 'High' ? 6 : 2;
    }

    return { ...h, distanceKm, matchScore: Math.round(score * 10) / 10, reasons };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, limit);
}

module.exports = { recommend };
