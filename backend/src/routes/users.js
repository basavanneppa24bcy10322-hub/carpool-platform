const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { approximateLocation } = require('../services/matchingService');

const router = express.Router();

// GET /api/users/:id — public profile (approx location for non-members)
router.get('/:id', authenticate, (req, res, next) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isSelf = req.user.id === user.id;

    // Check if requester is in any group with this user
    const sharedGroup = db.prepare(`
      SELECT gm1.group_id FROM group_memberships gm1
      JOIN group_memberships gm2 ON gm1.group_id = gm2.group_id
      WHERE gm1.user_id = ? AND gm2.user_id = ? AND gm1.status = 'approved' AND gm2.status = 'approved'
      LIMIT 1
    `).get(req.user.id, user.id);

    const showExactLocation = isSelf || !!sharedGroup;

    const { password_hash, ...safeUser } = user;

    if (!showExactLocation && safeUser.home_lat) {
      const approx = approximateLocation(safeUser.home_lat, safeUser.home_lng);
      safeUser.home_lat = approx.lat;
      safeUser.home_lng = approx.lng;
      safeUser.home_address_approx = safeUser.home_address_approx; // neighborhood only
    }

    res.json({ user: safeUser });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/profile
router.put('/profile', authenticate, (req, res, next) => {
  try {
    const { name, phone, homeAddress, workAddress, homeLat, homeLng, workLat, workLng, bio } = req.body;
    const userId = req.user.id;

    db.prepare(`
      UPDATE users SET 
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        home_address_approx = COALESCE(?, home_address_approx),
        work_address = COALESCE(?, work_address),
        home_lat = COALESCE(?, home_lat),
        home_lng = COALESCE(?, home_lng),
        work_lat = COALESCE(?, work_lat),
        work_lng = COALESCE(?, work_lng),
        bio = COALESCE(?, bio)
      WHERE id = ?
    `).run(name, phone, homeAddress, workAddress, homeLat, homeLng, workLat, workLng, bio, userId);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const { password_hash, ...safe } = updated;
    res.json({ user: safe });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/:id/report
router.post('/:id/report', authenticate, (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: 'Reason is required' });

    const reported = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
    if (!reported) return res.status(404).json({ error: 'User not found' });
    if (req.params.id === req.user.id) return res.status(400).json({ error: 'Cannot report yourself' });

    db.prepare('INSERT INTO reports (id, reporter_id, reported_id, reason) VALUES (?, ?, ?, ?)')
      .run(uuidv4(), req.user.id, req.params.id, reason);

    db.prepare('UPDATE users SET report_count = report_count + 1 WHERE id = ?').run(req.params.id);

    res.json({ message: 'Report submitted successfully' });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/:id/block
router.post('/:id/block', authenticate, (req, res, next) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ error: 'Cannot block yourself' });

    const blocked = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
    if (!blocked) return res.status(404).json({ error: 'User not found' });

    db.prepare('INSERT OR IGNORE INTO blocked_users (id, blocker_id, blocked_id) VALUES (?, ?, ?)')
      .run(uuidv4(), req.user.id, req.params.id);

    res.json({ message: 'User blocked successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
