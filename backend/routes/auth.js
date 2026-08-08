const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const store = require('../db/store');
const { genId, nowISO } = require('../utils/helpers');
const { signToken, authenticate } = require('../middleware/auth');

const VALID_ROLES = ['patient', 'health_worker', 'doctor', 'ambulance', 'admin'];

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, phone, password, role, language, extra } = req.body;
    if (!name || !phone || !password || !role) {
      return res.status(400).json({ error: 'name, phone, password and role are required.' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}` });
    }
    const existing = store.findOne('users', u => u.phone === phone);
    if (existing) {
      return res.status(409).json({ error: 'An account with this phone number already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      id: genId('user'),
      name, phone, role,
      passwordHash,
      language: language || 'en',
      profile: extra || {},
      createdAt: nowISO()
    };
    store.insert('users', user);
    const token = signToken(user);
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({ user: safeUser, token });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ error: 'phone and password are required.' });
    const user = store.findOne('users', u => u.phone === phone);
    if (!user) return res.status(401).json({ error: 'Invalid phone number or password.' });
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: 'Invalid phone number or password.' });
    const token = signToken(user);
    const { passwordHash, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const user = store.findById('users', req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const { passwordHash, ...safeUser } = user;
  res.json({ user: safeUser });
});

// PUT /api/auth/profile
router.put('/profile', authenticate, (req, res) => {
  const { name, language, profile } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (language) updates.language = language;
  if (profile) updates.profile = profile;
  const updated = store.update('users', req.user.id, updates);
  if (!updated) return res.status(404).json({ error: 'User not found.' });
  const { passwordHash, ...safeUser } = updated;
  res.json({ user: safeUser });
});

module.exports = router;
