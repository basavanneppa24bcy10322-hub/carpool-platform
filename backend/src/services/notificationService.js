const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');

/**
 * Modular NotificationService.
 * Currently: in-app only.
 * Future: plug in email/SMS/push by extending the send() method.
 */
class NotificationService {
  /**
   * Create and persist an in-app notification.
   */
  static create({ userId, type, title, body, referenceId = null, referenceType = null }) {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO notifications (id, user_id, type, title, body, reference_id, reference_type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, type, title, body, referenceId, referenceType);
    return id;
  }

  static notifyJoinRequest(groupOwner, requester, group) {
    return this.create({
      userId: groupOwner.id,
      type: 'join_request',
      title: '🚗 New Join Request',
      body: `${requester.name} wants to join your carpool group "${group.name}".`,
      referenceId: group.id,
      referenceType: 'group',
    });
  }

  static notifyApproval(user, group) {
    return this.create({
      userId: user.id,
      type: 'approval',
      title: '✅ Request Approved',
      body: `You have been approved to join "${group.name}". Welcome aboard!`,
      referenceId: group.id,
      referenceType: 'group',
    });
  }

  static notifyRejection(user, group) {
    return this.create({
      userId: user.id,
      type: 'rejection',
      title: '❌ Request Rejected',
      body: `Your request to join "${group.name}" was not approved this time.`,
      referenceId: group.id,
      referenceType: 'group',
    });
  }

  static notifyMemberLeft(groupOwner, member, group) {
    return this.create({
      userId: groupOwner.id,
      type: 'member_left',
      title: '👋 Member Left',
      body: `${member.name} has left your carpool group "${group.name}".`,
      referenceId: group.id,
      referenceType: 'group',
    });
  }

  static notifyGroupUpdate(userId, group) {
    return this.create({
      userId,
      type: 'group_update',
      title: '📝 Group Updated',
      body: `The carpool group "${group.name}" has been updated by the owner.`,
      referenceId: group.id,
      referenceType: 'group',
    });
  }

  static notifyBadgeEarned(userId, badgeName) {
    return this.create({
      userId,
      type: 'badge',
      title: '🏅 Badge Earned!',
      body: `Congratulations! You earned the "${badgeName}" badge.`,
      referenceId: null,
      referenceType: 'reward',
    });
  }

  static notifyRideCompleted(userId, groupName, points) {
    return this.create({
      userId,
      type: 'ride_complete',
      title: '🎉 Ride Completed',
      body: `Great job! You completed a ride with "${groupName}" and earned ${points} points.`,
      referenceId: null,
      referenceType: 'reward',
    });
  }
}

module.exports = NotificationService;
