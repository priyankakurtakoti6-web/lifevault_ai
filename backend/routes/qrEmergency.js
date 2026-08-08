const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const store = require('../db/store');
const { genId, nowISO, getLanIp } = require('../utils/helpers');
const { authenticate } = require('../middleware/auth');

// POST /api/qr/generate — generate emergency-access QR code for the logged-in patient
router.post('/generate', authenticate, async (req, res) => {
  try {
    const token = genId('emg');
    const user = store.findById('users', req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    store.update('users', req.user.id, { emergencyToken: token });

    // Prefer a fixed PUBLIC_BASE_URL (e.g. a real domain in production) if
    // one is configured. Otherwise fall back to the request's own Host
    // header — BUT if that host is "localhost"/"127.0.0.1" (i.e. someone
    // is browsing the app on the same machine the server runs on), swap
    // in the server's LAN IP instead. A QR code baked with "localhost"
    // only ever resolves to whichever device scans it — never back to
    // this server — so it would look like it "isn't working" for anyone
    // scanning it on their phone. Using the LAN IP means it just works
    // for any device on the same Wi-Fi network.
    let baseUrl = process.env.PUBLIC_BASE_URL || req.headers['x-frontend-url'];
    if (!baseUrl) {
      const host = req.get('host') || '';
      const [hostname, port] = host.split(':');
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        const lanIp = getLanIp();
        baseUrl = lanIp ? `${req.protocol}://${lanIp}${port ? ':' + port : ''}` : `${req.protocol}://${host}`;
      } else {
        baseUrl = `${req.protocol}://${host}`;
      }
    }
    const emergencyUrl = `${baseUrl}/emergency.html?token=${token}`;
    const qrDataUrl = await QRCode.toDataURL(emergencyUrl, { width: 300, margin: 1 });

    res.json({ token, emergencyUrl, qrDataUrl });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to generate QR code.' });
  }
});

// GET /api/qr/emergency/:token — PUBLIC emergency view (no auth — for first responders)
router.get('/emergency/:token', (req, res) => {
  const { token } = req.params;
  const user = store.findOne('users', u => u.emergencyToken === token);
  if (!user) return res.status(404).json({ error: 'Invalid or expired emergency QR code.' });

  const records = store.find('healthRecords', r => r.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  const profile = user.profile || {};
  res.json({
    name: user.name,
    phone: user.phone,
    language: user.language || 'en',
    age: profile.age || null,
    bloodGroup: profile.bloodGroup || 'Not specified',
    allergies: profile.allergies || 'None recorded',
    chronicConditions: profile.chronicConditions || [],
    emergencyContact: profile.emergencyContact || 'Not specified',
    recentRecords: records.map(r => ({
      type: r.type, title: r.title || r.symptomResult?.summary, createdAt: r.createdAt
    }))
  });
});

module.exports = router;
