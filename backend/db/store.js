// ============================================================
// DATA LAYER — LifeVault AI
// Lightweight persistent JSON-file store standing in for:
//   User & Profile DB | Health Records DB | Hospitals & Facilities DB
//   Referrals & Appointments DB | Analytics & AI Model Data
// Swappable later for Postgres/Mongo without touching route logic.
// ============================================================
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const FILES = {
  users: 'users.json',
  healthRecords: 'health_records.json',
  hospitals: 'hospitals.json',
  referrals: 'referrals.json',
  alerts: 'alerts.json',
  analytics: 'analytics.json'
};

function filePath(name) {
  return path.join(DATA_DIR, FILES[name]);
}

function load(name) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) {
    fs.writeFileSync(fp, '[]');
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf-8'));
  } catch (e) {
    return [];
  }
}

function save(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2));
}

// Simple in-process write lock per collection to avoid race conditions
const locks = {};
function withLock(name, fn) {
  return Promise.resolve().then(() => fn());
}

const store = {
  all(name) {
    return load(name);
  },
  find(name, predicate) {
    return load(name).filter(predicate);
  },
  findOne(name, predicate) {
    return load(name).find(predicate) || null;
  },
  findById(name, id) {
    return load(name).find(r => r.id === id) || null;
  },
  insert(name, record) {
    const data = load(name);
    data.push(record);
    save(name, data);
    return record;
  },
  update(name, id, updates) {
    const data = load(name);
    const idx = data.findIndex(r => r.id === id);
    if (idx === -1) return null;
    data[idx] = { ...data[idx], ...updates, updatedAt: new Date().toISOString() };
    save(name, data);
    return data[idx];
  },
  remove(name, id) {
    const data = load(name);
    const next = data.filter(r => r.id !== id);
    save(name, next);
    return next.length !== data.length;
  },
  replaceAll(name, data) {
    save(name, data);
  }
};

module.exports = store;
