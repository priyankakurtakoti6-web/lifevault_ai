const crypto = require('crypto');
const os = require('os');

function genId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}${Date.now().toString(36)}`;
}

function nowISO() {
  return new Date().toISOString();
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = d => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Finds this machine's LAN IP (e.g. 192.168.1.42) by scanning network
// interfaces for a non-internal IPv4 address. Used to build URLs that a
// phone on the same Wi-Fi can actually reach — "localhost" in a URL only
// ever means "this device", so a QR code baked with localhost is dead on
// arrival for any other device that scans it.
function getLanIp() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return null;
}

module.exports = { genId, nowISO, haversineKm, getLanIp };
