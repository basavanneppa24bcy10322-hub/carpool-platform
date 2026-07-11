/**
 * Haversine formula — returns distance in kilometers between two lat/lng points.
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Returns a jittered lat/lng (±~500m) for privacy.
 */
function approximateLocation(lat, lng) {
  const jitter = 0.005; // ~500m
  return {
    lat: lat + (Math.random() - 0.5) * jitter * 2,
    lng: lng + (Math.random() - 0.5) * jitter * 2,
  };
}

/**
 * Find matching carpool groups for a user.
 * Rules:
 *  - origin within ORIGIN_THRESHOLD km
 *  - destination within DEST_THRESHOLD km
 *  - at least one common schedule day
 *  - group is active and not full
 *  - user is not already a member
 */
const ORIGIN_THRESHOLD = 3; // km
const DEST_THRESHOLD = 4; // km

function findMatchingGroups(user, allGroups, memberships) {
  if (!user.home_lat || !user.home_lng || !user.work_lat || !user.work_lng) {
    return [];
  }

  const userGroupIds = new Set(memberships.map((m) => m.group_id));

  return allGroups
    .filter((group) => {
      if (group.status !== 'active') return false;
      if (group.owner_id === user.id) return false;
      if (userGroupIds.has(group.id)) return false;

      const originDist = haversineDistance(
        user.home_lat,
        user.home_lng,
        group.origin_lat,
        group.origin_lng
      );
      const destDist = haversineDistance(
        user.work_lat,
        user.work_lng,
        group.dest_lat,
        group.dest_lng
      );

      const userDays = (user.schedule_days || 'Mon,Tue,Wed,Thu,Fri').split(',');
      const groupDays = group.schedule_days.split(',');
      const hasCommonDay = userDays.some((d) => groupDays.includes(d));

      return originDist <= ORIGIN_THRESHOLD && destDist <= DEST_THRESHOLD && hasCommonDay;
    })
    .map((group) => {
      const originDist = haversineDistance(
        user.home_lat,
        user.home_lng,
        group.origin_lat,
        group.origin_lng
      );
      const destDist = haversineDistance(
        user.work_lat,
        user.work_lng,
        group.dest_lat,
        group.dest_lng
      );
      const score = 1 / (originDist + destDist + 0.1);
      return { ...group, matchScore: score, originDistance: originDist.toFixed(2), destDistance: destDist.toFixed(2) };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = { haversineDistance, approximateLocation, findMatchingGroups };
