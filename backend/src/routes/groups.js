const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { findMatchingGroups } = require('../services/matchingService');
const NotificationService = require('../services/notificationService');

const router = express.Router();

function enrichGroup(group) {
  const owner = db.prepare('SELECT id, name, avatar_initials, is_verified FROM users WHERE id = ?').get(group.owner_id);
  const members = db.prepare(`
    SELECT u.id, u.name, u.avatar_initials, u.is_verified, gm.status, gm.role, gm.rides_completed, gm.joined_at
    FROM group_memberships gm
    JOIN users u ON u.id = gm.user_id
    WHERE gm.group_id = ?
    ORDER BY gm.joined_at ASC
  `).all(group.id);

  const approvedCount = members.filter((m) => m.status === 'approved').length;

  return {
    ...group,
    schedule_days: group.schedule_days ? group.schedule_days.split(',') : [],
    owner,
    members,
    approvedCount,
    isFull: approvedCount >= group.max_members,
  };
}

// GET /api/groups — browse/search
router.get('/', authenticate, (req, res, next) => {
  try {
    const { q, status = 'active', page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = 'SELECT * FROM carpool_groups WHERE status = ?';
    const params = [status];

    if (q) {
      query += ' AND (name LIKE ? OR origin_name LIKE ? OR dest_name LIKE ?)';
      const searchTerm = `%${q}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const groups = db.prepare(query).all(...params);
    const enriched = groups.map(enrichGroup);

    const totalRow = db.prepare('SELECT COUNT(*) as count FROM carpool_groups WHERE status = ?').get(status);
    res.json({ groups: enriched, total: totalRow.count, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
});

// GET /api/groups/suggested — matching for current user
router.get('/suggested', authenticate, (req, res, next) => {
  try {
    const allGroups = db.prepare('SELECT * FROM carpool_groups WHERE status = ?').all('active');
    const memberships = db.prepare('SELECT * FROM group_memberships WHERE user_id = ?').all(req.user.id);
    const matches = findMatchingGroups(req.user, allGroups, memberships);
    const enriched = matches.slice(0, 6).map((g) => ({
      ...enrichGroup(g),
      matchScore: g.matchScore,
      originDistance: g.originDistance,
      destDistance: g.destDistance,
    }));
    res.json({ groups: enriched });
  } catch (err) {
    next(err);
  }
});

// GET /api/groups/:id
router.get('/:id', authenticate, (req, res, next) => {
  try {
    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    const membership = db.prepare('SELECT * FROM group_memberships WHERE group_id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);

    const enriched = enrichGroup(group);
    enriched.currentUserMembership = membership || null;

    res.json({ group: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/groups — create
router.post('/', authenticate, (req, res, next) => {
  try {
    const {
      name, description, originLat, originLng, originName,
      destLat, destLng, destName, scheduleDays, departTime,
      returnTime, maxMembers, vehicleType,
    } = req.body;

    if (!name || !originLat || !originLng || !destLat || !destLng || !scheduleDays || !departTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = uuidv4();
    const daysStr = Array.isArray(scheduleDays) ? scheduleDays.join(',') : scheduleDays;

    db.prepare(`
      INSERT INTO carpool_groups (id, owner_id, name, description, origin_lat, origin_lng, origin_name, dest_lat, dest_lng, dest_name, schedule_days, depart_time, return_time, max_members, vehicle_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, req.user.id, name, description || null,
      originLat, originLng, originName || 'Origin',
      destLat, destLng, destName || 'Destination',
      daysStr, departTime, returnTime || null,
      maxMembers || 4, vehicleType || 'Sedan'
    );

    // Auto-add owner as approved member
    db.prepare(`
      INSERT INTO group_memberships (id, group_id, user_id, status, role)
      VALUES (?, ?, ?, 'approved', 'owner')
    `).run(uuidv4(), id, req.user.id);


    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(id);
    res.status(201).json({ group: enrichGroup(group) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/groups/:id
router.put('/:id', authenticate, (req, res, next) => {
  try {
    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.owner_id !== req.user.id) return res.status(403).json({ error: 'Only the group owner can edit this group' });

    const { name, description, scheduleDays, departTime, returnTime, maxMembers, vehicleType, status } = req.body;
    const daysStr = scheduleDays ? (Array.isArray(scheduleDays) ? scheduleDays.join(',') : scheduleDays) : group.schedule_days;

    db.prepare(`
      UPDATE carpool_groups SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        schedule_days = ?,
        depart_time = COALESCE(?, depart_time),
        return_time = COALESCE(?, return_time),
        max_members = COALESCE(?, max_members),
        vehicle_type = COALESCE(?, vehicle_type),
        status = COALESCE(?, status)
      WHERE id = ?
    `).run(name, description, daysStr, departTime, returnTime, maxMembers, vehicleType, status, req.params.id);

    // Notify all members about the update
    const approvedMembers = db.prepare(`
      SELECT user_id FROM group_memberships WHERE group_id = ? AND status = 'approved' AND user_id != ?
    `).all(req.params.id, req.user.id);

    const updatedGroup = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.id);
    approvedMembers.forEach((m) => NotificationService.notifyGroupUpdate(m.user_id, updatedGroup));

    res.json({ group: enrichGroup(updatedGroup) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/groups/:id
router.delete('/:id', authenticate, (req, res, next) => {
  try {
    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.owner_id !== req.user.id) return res.status(403).json({ error: 'Only the group owner can delete this group' });

    db.prepare('UPDATE carpool_groups SET status = ? WHERE id = ?').run('cancelled', req.params.id);
    res.json({ message: 'Group cancelled successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
