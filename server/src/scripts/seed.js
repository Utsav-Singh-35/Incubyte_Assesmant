const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');

function daysFromNow(days, hour = 19) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function ensureUser({ name, email, password, role }) {
  const existing = await User.findOne({ email });
  if (existing) {
    return existing;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ name, email, passwordHash, role });
}

async function seedDatabase() {
  await connectDB();

  const admin = await ensureUser({
    name: 'Admin Organizer',
    email: 'admin@eventpulse.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
    role: 'admin'
  });

  await ensureUser({
    name: 'Demo Attendee',
    email: 'user@eventpulse.com',
    password: process.env.SEED_USER_PASSWORD || 'User@123',
    role: 'user'
  });

  const sampleEvents = [
    {
      eventCode: 'CONC-2026-01',
      name: 'Midnight Symphony & Lights',
      venue: 'Royal Opera Pavilion',
      category: 'concert',
      dateTime: daysFromNow(7, 20),
      ticketPrice: 65,
      seatsAvailable: 120
    },
    {
      eventCode: 'CONF-2026-02',
      name: 'Full-Stack & AI Engineering Summit',
      venue: 'Metro Tech Convention Center',
      category: 'conference',
      dateTime: daysFromNow(14, 10),
      ticketPrice: 149,
      seatsAvailable: 200
    },
    {
      eventCode: 'SPRT-2026-03',
      name: 'Championship Premier Derby',
      venue: 'National Arena Stadium',
      category: 'sports',
      dateTime: daysFromNow(21, 18),
      ticketPrice: 85,
      seatsAvailable: 45
    },
    {
      eventCode: 'THTR-2026-04',
      name: 'The Glass Orchestra',
      venue: 'Crescent Repertory Theatre',
      category: 'theatre',
      dateTime: daysFromNow(10, 19),
      ticketPrice: 55,
      seatsAvailable: 8
    },
    {
      eventCode: 'CONC-2026-05',
      name: 'Indie Acoustic Unplugged',
      venue: 'Harborfront Loft',
      category: 'concert',
      dateTime: daysFromNow(5, 21),
      ticketPrice: 40,
      seatsAvailable: 0
    },
    {
      eventCode: 'CONF-2026-06',
      name: 'Cloud Native & TDD Workshop',
      venue: 'Innovation Hub Hall B',
      category: 'conference',
      dateTime: daysFromNow(28, 9),
      ticketPrice: 95,
      seatsAvailable: 60
    }
  ];

  for (const eventData of sampleEvents) {
    await Event.findOneAndUpdate(
      { eventCode: eventData.eventCode },
      { $setOnInsert: { ...eventData, createdBy: admin._id } },
      { upsert: true, new: true }
    );
  }

  console.log('Seed completed: demo admin, demo user, and sample upcoming events ready.');
  await disconnectDB();
}

if (require.main === module) {
  seedDatabase().catch(async (error) => {
    console.error('Seed failed:', error.message);
    await disconnectDB();
    process.exit(1);
  });
}

module.exports = { seedDatabase };
