// ============================================================
// AI & INTELLIGENCE LAYER — Real-time Nearby Hospital Lookup
// Queries OpenStreetMap's Overpass API (free, no API key needed)
// for actual hospitals/clinics around the patient's live GPS
// position, so hospital suggestions aren't limited to the small
// set of hospitals manually registered in this system.
//
// This is merged with (not a replacement for) the registered
// hospital directory: registered hospitals carry live bed-
// availability and referral routing, OSM results give real-world
// coverage everywhere else. Never throws — any network failure,
// timeout, or missing GPS just yields an empty list so triage and
// the hospital dashboard keep working offline.
// ============================================================

const OVERPASS_ENDPOINT = 'https://overpass-api.de/api/interpreter';

function buildAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'] && tags['addr:street']
      ? `${tags['addr:housenumber']} ${tags['addr:street']}`
      : tags['addr:street'],
    tags['addr:suburb'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
  ].filter(Boolean);
  return parts.join(', ') || tags['addr:full'] || '';
}

async function fetchNearbyOSMHospitals(lat, lng, { radiusMeters = 15000, limit = 10, timeoutMs = 6000 } = {}) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return [];

  const query = `
    [out:json][timeout:10];
    (
      node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      node["amenity"="clinic"](around:${radiusMeters},${lat},${lng});
    );
    out center ${limit * 2};
  `;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(OVERPASS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: query,
      signal: controller.signal
    });
    if (!response.ok) return [];
    const data = await response.json();

    const results = (data.elements || [])
      .map(el => {
        const elLat = el.lat ?? (el.center && el.center.lat);
        const elLng = el.lon ?? (el.center && el.center.lon);
        if (typeof elLat !== 'number' || typeof elLng !== 'number') return null;
        const tags = el.tags || {};
        if (!tags.name) return null; // skip unnamed nodes — not useful to show a patient
        return {
          id: `osm_${el.type}_${el.id}`,
          name: tags.name,
          tier: tags.amenity === 'clinic' ? 'Clinic' : 'Hospital',
          specialties: ['general', 'multi-specialty'],
          lat: elLat,
          lng: elLng,
          // Real-time bed counts aren't published on OpenStreetMap, so we
          // deliberately leave these null (unknown) rather than 0 — the
          // recommendation engine treats null differently from "no beds".
          bedsAvailable: null,
          totalBeds: null,
          hasICU: tags.emergency === 'yes' || undefined,
          hasEmergency: tags.emergency === 'yes',
          phone: tags.phone || tags['contact:phone'] || '',
          address: buildAddress(tags),
          isRegistered: false,
          source: 'openstreetmap'
        };
      })
      .filter(Boolean)
      .slice(0, limit);

    return results;
  } catch (e) {
    // Timeout, offline, or Overpass rate-limited — degrade gracefully.
    return [];
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { fetchNearbyOSMHospitals };
