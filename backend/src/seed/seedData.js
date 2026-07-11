/**
 * Seed script — run with: node src/seed/seedData.js
 * Creates 5 users, 4 groups, approved memberships.
 * All user passwords: password123
 */

const path = require('path');
// Ensure we load the db from the right place
process.chdir(path.join(__dirname, '../..'));

const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

console.log('🌱 Seeding database...');

// Clear existing data
db.exec(`
  DELETE FROM reports;
  DELETE FROM blocked_users;
  DELETE FROM notifications;
  DELETE FROM group_memberships;
  DELETE FROM carpool_groups;
  DELETE FROM users;
`);

const passwordHash = bcrypt.hashSync('password123', 10);

// ============ USERS ============
const users = [
  {
    id: uuidv4(),
    name: 'Basu',
    email: 'basu@example.com',
    initials: 'B',
    homeLat: 12.9692, homeLng: 79.1559,
    homeAddress: 'VIT Vellore, Tamil Nadu',
    workLat: 13.0827, workLng: 80.2707,
    workAddress: 'Chennai Central',
    phone: '+91-98765-43210',
    bio: 'VIT student, carpooling daily to Chennai!',
    points: 0,
  },
  {
    id: uuidv4(),
    name: 'Rahul Kumar',
    email: 'rahul.kumar@example.com',
    initials: 'RK',
    homeLat: 12.9716, homeLng: 79.1327,
    homeAddress: 'Katpadi, Vellore',
    workLat: 12.9250, workLng: 80.1000,
    workAddress: 'Guindy, Chennai',
    phone: '+91-98765-43211',
    bio: 'Software engineer commuting Chennai daily.',
    points: 0,
  },
  {
    id: uuidv4(),
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    initials: 'PS',
    homeLat: 12.9165, homeLng: 79.1325,
    homeAddress: 'Vellore Bus Stand',
    workLat: 13.0418, workLng: 80.2341,
    workAddress: 'T Nagar, Chennai',
    phone: '+91-98765-43212',
    bio: 'College student, loves carpooling to save time.',
    points: 0,
  },
  {
    id: uuidv4(),
    name: 'Arjun Reddy',
    email: 'arjun.reddy@example.com',
    initials: 'AR',
    homeLat: 12.9342, homeLng: 79.1612,
    homeAddress: 'Sathuvachari, Vellore',
    workLat: 12.9262, workLng: 80.0705,
    workAddress: 'Tambaram, Chennai',
    phone: '+91-98765-43213',
    bio: 'Product manager. Carpool makes commuting bearable.',
    points: 0,
  },
  {
    id: uuidv4(),
    name: 'Karthik Iyer',
    email: 'karthik.iyer@example.com',
    initials: 'KI',
    homeLat: 12.9266, homeLng: 79.1519,
    homeAddress: 'Bagayam, Vellore',
    workLat: 12.9950, workLng: 80.2209,
    workAddress: 'Anna University, Chennai',
    phone: '+91-98765-43214',
    bio: 'Engineering student. Carpooling saves money!',
    points: 0,
  },
];

const insertUser = db.prepare(`
  INSERT INTO users (id, name, email, password_hash, phone, home_lat, home_lng, home_address_approx, work_address, work_lat, work_lng, is_verified, avatar_initials, bio)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
`);

users.forEach((u) => {
  insertUser.run(u.id, u.name, u.email, passwordHash, u.phone, u.homeLat, u.homeLng, u.homeAddress, u.workAddress, u.workLat, u.workLng, u.initials, u.bio);
});
console.log('✅ Users seeded:', users.length);

// ============ GROUPS ============
const groups = [
  {
    id: uuidv4(),
    ownerId: users[0].id,
    name: 'VIT Vellore → Chennai Daily Ride',
    description: 'Daily commute from VIT campus to Chennai Central. AC car, comfortable seating.',
    originLat: 12.9692, originLng: 79.1559, originName: 'VIT Vellore',
    destLat: 13.0827, destLng: 80.2707, destName: 'Chennai Central',
    days: 'Mon,Tue,Wed,Thu,Fri',
    departTime: '07:00',
    returnTime: '18:00',
    maxMembers: 4,
    vehicleType: 'Toyota Innova',
  },
  {
    id: uuidv4(),
    ownerId: users[1].id,
    name: 'Katpadi → Chennai Office Carpool',
    description: 'Office carpool from Katpadi to Guindy IT corridor. Sharing fuel costs.',
    originLat: 12.9716, originLng: 79.1327, originName: 'Katpadi, Vellore',
    destLat: 12.9250, destLng: 80.1000, destName: 'Guindy, Chennai',
    days: 'Mon,Tue,Wed,Thu,Fri',
    departTime: '07:30',
    returnTime: '19:00',
    maxMembers: 4,
    vehicleType: 'Hyundai Creta',
  },
  {
    id: uuidv4(),
    ownerId: users[2].id,
    name: 'Vellore Students Carpool',
    description: 'Students heading to Chennai for internships and college. Fun ride guaranteed!',
    originLat: 12.9165, originLng: 79.1325, originName: 'Vellore Bus Stand',
    destLat: 12.9950, destLng: 80.2209, destName: 'Anna University, Chennai',
    days: 'Mon,Wed,Fri',
    departTime: '08:00',
    returnTime: '17:30',
    maxMembers: 5,
    vehicleType: 'Maruti Swift',
  },
  {
    id: uuidv4(),
    ownerId: users[3].id,
    name: 'Weekend Chennai Ride',
    description: 'Weekend trip from Sathuvachari to Chennai for shopping and leisure. Join us!',
    originLat: 12.9342, originLng: 79.1612, originName: 'Sathuvachari, Vellore',
    destLat: 13.0418, destLng: 80.2341, destName: 'T Nagar, Chennai',
    days: 'Sat,Sun',
    departTime: '09:00',
    returnTime: '20:00',
    maxMembers: 4,
    vehicleType: 'Tata Nexon',
  },
];

const insertGroup = db.prepare(`
  INSERT INTO carpool_groups (id, owner_id, name, description, origin_lat, origin_lng, origin_name, dest_lat, dest_lng, dest_name, schedule_days, depart_time, return_time, max_members, vehicle_type)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

groups.forEach((g) => {
  insertGroup.run(g.id, g.ownerId, g.name, g.description, g.originLat, g.originLng, g.originName, g.destLat, g.destLng, g.destName, g.days, g.departTime, g.returnTime, g.maxMembers, g.vehicleType);
});
console.log('✅ Groups seeded:', groups.length);

// ============ MEMBERSHIPS ============
const insertMembership = db.prepare(`
  INSERT OR IGNORE INTO group_memberships (id, group_id, user_id, status, role, rides_completed)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const memberships = [
  // Group 0 - VIT→Chennai Daily Ride: Basu (owner), Rahul + Priya members
  { groupIdx: 0, userIdx: 0, status: 'approved', role: 'owner', rides: 10 },
  { groupIdx: 0, userIdx: 1, status: 'approved', role: 'member', rides: 8 },
  { groupIdx: 0, userIdx: 2, status: 'approved', role: 'member', rides: 6 },

  // Group 1 - Katpadi→Chennai Office: Rahul (owner), Arjun member
  { groupIdx: 1, userIdx: 1, status: 'approved', role: 'owner', rides: 14 },
  { groupIdx: 1, userIdx: 3, status: 'approved', role: 'member', rides: 12 },

  // Group 2 - Vellore Students: Priya (owner), Karthik member
  { groupIdx: 2, userIdx: 2, status: 'approved', role: 'owner', rides: 5 },
  { groupIdx: 2, userIdx: 4, status: 'approved', role: 'member', rides: 4 },

  // Group 3 - Weekend Chennai: Arjun (owner), Karthik + Basu members
  { groupIdx: 3, userIdx: 3, status: 'approved', role: 'owner', rides: 3 },
  { groupIdx: 3, userIdx: 4, status: 'approved', role: 'member', rides: 2 },
  { groupIdx: 3, userIdx: 0, status: 'approved', role: 'member', rides: 2 },
];

memberships.forEach((m) => {
  insertMembership.run(uuidv4(), groups[m.groupIdx].id, users[m.userIdx].id, m.status, m.role, m.rides);
});
console.log('✅ Memberships seeded:', memberships.length);

// ============ NOTIFICATIONS ============
const insertNotif = db.prepare(`
  INSERT INTO notifications (id, user_id, type, title, body, reference_id, reference_type, is_read)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const notifData = [
  { userIdx: 0, type: 'approval', title: '✅ Welcome to your group!', body: 'Rahul Kumar has joined your carpool "VIT Vellore → Chennai Daily Ride".', refIdx: 0 },
  { userIdx: 1, type: 'approval', title: '✅ Join Request Approved', body: 'You have been approved to join "VIT Vellore → Chennai Daily Ride". Welcome aboard!', refIdx: 0 },
  { userIdx: 2, type: 'approval', title: '✅ Join Request Approved', body: 'You have been approved to join "Vellore Students Carpool". Have a great ride!', refIdx: 2 },
];

notifData.forEach((n) => {
  insertNotif.run(
    uuidv4(), users[n.userIdx].id, n.type, n.title, n.body,
    groups[n.refIdx].id, 'group', 0
  );
});
console.log('✅ Notifications seeded');

console.log('\n🎉 Database seeded successfully!');
console.log('\nDemo accounts (password: password123):');
users.forEach((u) => console.log(`  📧 ${u.email} — ${u.name}`));
