const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');
const NotificationService = require('../services/notificationService');

const router = express.Router();

// POST /api/groups/:id/join — request to join
router.post('/:id/join', authenticate, (req, res, next) => {
  try {
    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.status !== 'active') return res.status(400).json({ error: 'Group is not active' });

    const existing = db.prepare('SELECT * FROM group_memberships WHERE group_id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (existing) return res.status(409).json({ error: `Already a member (status: ${existing.status})` });

    // Check if full
    const approvedCount = db.prepare("SELECT COUNT(*) as count FROM group_memberships WHERE group_id = ? AND status = 'approved'")
      .get(req.params.id).count;
    if (approvedCount >= group.max_members) return res.status(400).json({ error: 'Group is full' });

    const membershipId = uuidv4();
    db.prepare(`
      INSERT INTO group_memberships (id, group_id, user_id, status, role)
      VALUES (?, ?, ?, 'pending', 'member')
    `).run(membershipId, req.params.id, req.user.id);

    // Notify group owner
    const owner = db.prepare('SELECT * FROM users WHERE id = ?').get(group.owner_id);
    NotificationService.notifyJoinRequest(owner, req.user, group);

    res.status(201).json({ message: 'Join request sent successfully', membershipId });
  } catch (err) {
    next(err);
  }
});

// PUT /api/groups/:groupId/members/:userId — approve or reject
router.put('/:groupId/members/:userId', authenticate, (req, res, next) => {
  try {
    const { action } = req.body; // 'approve' | 'reject'
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be approve or reject' });
    }

    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.owner_id !== req.user.id) return res.status(403).json({ error: 'Only the group owner can approve/reject' });

    const membership = db.prepare('SELECT * FROM group_memberships WHERE group_id = ? AND user_id = ?')
      .get(req.params.groupId, req.params.userId);
    if (!membership) return res.status(404).json({ error: 'Membership request not found' });
    if (membership.status !== 'pending') return res.status(400).json({ error: 'Request is no longer pending' });

    if (action === 'approve') {
      const approvedCount = db.prepare("SELECT COUNT(*) as count FROM group_memberships WHERE group_id = ? AND status = 'approved'")
        .get(req.params.groupId).count;
      if (approvedCount >= group.max_members) return res.status(400).json({ error: 'Group is now full' });

      db.prepare("UPDATE group_memberships SET status = 'approved' WHERE group_id = ? AND user_id = ?")
        .run(req.params.groupId, req.params.userId);

      const member = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.userId);
      NotificationService.notifyApproval(member, group);
    } else {
      db.prepare("UPDATE group_memberships SET status = 'rejected' WHERE group_id = ? AND user_id = ?")
        .run(req.params.groupId, req.params.userId);

      const member = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.userId);
      NotificationService.notifyRejection(member, group);
    }

    res.json({ message: `Member ${action}d successfully` });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/groups/:groupId/members/:userId — leave or remove
router.delete('/:groupId/members/:userId', authenticate, (req, res, next) => {
  try {
    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    const isSelf = req.params.userId === req.user.id;
    const isOwner = group.owner_id === req.user.id;

    if (!isSelf && !isOwner) return res.status(403).json({ error: 'Unauthorized' });
    if (isSelf && group.owner_id === req.user.id) {
      return res.status(400).json({ error: 'Owner cannot leave the group. Delete it instead.' });
    }

    db.prepare('DELETE FROM group_memberships WHERE group_id = ? AND user_id = ?')
      .run(req.params.groupId, req.params.userId);

    if (!isSelf) {
      // Owner removed a member — notify the removed member
      const removedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.userId);
      if (removedUser) {
        NotificationService.create({
          userId: req.params.userId,
          type: 'removed',
          title: '🚫 Removed from Group',
          body: `You have been removed from the carpool group "${group.name}".`,
          referenceId: group.id,
          referenceType: 'group',
        });
      }
    } else {
      // Member left — notify owner
      const owner = db.prepare('SELECT * FROM users WHERE id = ?').get(group.owner_id);
      if (owner) NotificationService.notifyMemberLeft(owner, req.user, group);
    }

    res.json({ message: isSelf ? 'Left group successfully' : 'Member removed successfully' });
  } catch (err) {
    next(err);
  }
});

// POST /api/groups/:groupId/rides/complete — mark a ride as completed
router.post('/:groupId/rides/complete', authenticate, (req, res, next) => {
  try {
    const group = db.prepare('SELECT * FROM carpool_groups WHERE id = ?').get(req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.owner_id !== req.user.id) return res.status(403).json({ error: 'Only the group owner can mark rides complete' });

    const approvedMembers = db.prepare("SELECT user_id FROM group_memberships WHERE group_id = ? AND status = 'approved'")
      .all(req.params.groupId);

    approvedMembers.forEach((m) => {
      db.prepare("UPDATE group_memberships SET rides_completed = rides_completed + 1 WHERE group_id = ? AND user_id = ?")
        .run(req.params.groupId, m.user_id);
    });

    res.json({ message: `Ride completed for ${approvedMembers.length} members` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
