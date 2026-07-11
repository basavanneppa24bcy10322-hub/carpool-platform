const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/jwt');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

function safeUser(user) {
  const { password_hash, ...safe } = user;
  return safe;
}

// POST /api/auth/register
router.post('/register', (req, res, next) => {
  try {
    const { name, email, password, phone, homeAddress, workAddress, homeLat, homeLng, workLat, workLng } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const id = uuidv4();
    const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, phone, home_lat, home_lng, home_address_approx, work_address, work_lat, work_lng, is_verified, avatar_initials)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      id, name, email.toLowerCase(), passwordHash, phone || null,
      homeLat || null, homeLng || null, homeAddress || null,
      workAddress || null, workLat || null, workLng || null, initials
    );

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(201).json({ token, user: safeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (user.is_blocked) {
      return res.status(403).json({ error: 'Account has been blocked' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ token, user: safeUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const { password_hash, ...safe } = req.user;
  res.json({ user: safe });
});

module.exports = router;
