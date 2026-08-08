// ============================================================
// LIFEVAULT AI — MAIN SERVER
// AI-Powered Rural Healthcare Triage and Referral System
//
// Wires together:
//   USER LAYER        -> served by /frontend (static) + /api/auth
//   APPLICATION LAYER  -> /api/auth, /api/symptoms, /api/records,
//                         /api/qr, /api/hospitals, /api/referrals, /api/alerts
//   AI & INTELLIGENCE  -> backend/ai/* (used internally by routes above)
//   DATA LAYER          -> backend/db/store.js (JSON-file persistent store)
//   EXTERNAL INTEGRATIONS -> /api/integrations/* (clearly labeled stubs)
//   SECURITY & COMPLIANCE -> JWT auth, bcrypt hashing, role-based access,
//                            helmet-style headers, audit log
// ============================================================
// Load backend/.env in local development if present (no-op in most PaaS
// deployments, which inject real env vars directly — dotenv just won't
// find a file there and silently does nothing).
try { require('dotenv').config(); } catch (e) { /* dotenv not installed — fine in prod */ }

const path = require('path');
const express = require('express');
const cors = require('cors');

const store = require('./db/store');
const { genId, nowISO } = require('./utils/helpers');

const app = express();
const PORT = process.env.PORT || 4000;

// ---------- SECURITY & COMPLIANCE: basic hardening ----------
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// ---------- SECURITY & COMPLIANCE: simple audit log ----------
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    store.insert('analytics', {
      id: genId('log'),
      type: 'request',
      method: req.method,
      path: req.path,
      ip: req.ip,
      createdAt: nowISO()
    });
  }
  next();
});

// ---------- APPLICATION LAYER: API routes ----------
app.use('/api/auth', require('./routes/auth'));
app.use('/api/symptoms', require('./routes/symptoms'));
app.use('/api/records', require('./routes/healthRecords'));
app.use('/api/qr', require('./routes/qrEmergency'));
app.use('/api/hospitals', require('./routes/hospitals'));
app.use('/api/referrals', require('./routes/referrals'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/tts', require('./routes/tts'));
app.use('/api/integrations', require('./routes/externalIntegrations'));

// ---------- DEPLOYMENT ENVIRONMENT: health & readiness ----------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'LifeVault AI Backend',
    time: nowISO(),
    layers: {
      application: 'up',
      ai_intelligence: 'up',
      data: 'up (json-store)',
      external_integrations: 'stubbed'
    }
  });
});

// ---------- USER LAYER: serve the frontend ----------
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_DIR));

// Fallback to index.html for any non-API route (simple SPA-style routing
// for pages that are opened directly, e.g. /dashboard)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'), err => {
    if (err) next();
  });
});

// ---------- Error handler ----------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log('============================================================');
  console.log('  LIFEVAULT AI — Rural Healthcare Triage & Referral System');
  console.log('============================================================');
  console.log(`  Server running at: http://localhost:${PORT}`);
  console.log(`  Health check:      http://localhost:${PORT}/api/health`);
  console.log('============================================================');
});
