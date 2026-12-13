const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');
const Comment = require('../models/Comment');

function daysFromNow(days, hour = 19) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 30, 0, 0);
  return date;
}

async function ensureUser({ name, email, password, role }) {
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.name !== name) {
      existing.name = name;
      await existing.save();
    }
    return existing;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ name, email, passwordHash, role });
}

async function seedDatabase() {
  await connectDB();

  const admin = await ensureUser({
    name: 'Priya Nair',
    email: 'admin@eventpulse.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
    role: 'admin'
  });

  const aarav = await ensureUser({
    name: 'Aarav Sharma',
    email: 'user@eventpulse.com',
    password: process.env.SEED_USER_PASSWORD || 'User@123',
    role: 'user'
  });

  const ananya = await ensureUser({
    name: 'Ananya Deshmukh',
    email: 'ananya@eventpulse.in',
    password: process.env.SEED_USER_PASSWORD || 'User@123',
    role: 'user'
  });

  const kabir = await ensureUser({
    name: 'Kabir Malhotra',
    email: 'kabir@eventpulse.in',
    password: process.env.SEED_USER_PASSWORD || 'User@123',
    role: 'user'
  });

  const indianEvents = [
    {
      eventCode: 'CONC-2026-01',
      name: 'Mumbai Sangeet & Symphony Live',
      venue: 'Jio World Garden, Bandra Kurla Complex',
      city: 'Mumbai',
      category: 'concert',
      dateTime: daysFromNow(7, 19),
      ticketPrice: 2499,
      seatsAvailable: 120,
      description:
        'An open-air acoustic and orchestral evening uniting contemporary Indian film melodies with a 28-piece chamber ensemble under the BKC skyline.',
      organizer: {
        name: 'Rohan Kulkarni',
        organization: 'Swaralaya Live Entertainment',
        email: 'events@swaralayalive.in',
        phone: '+91 98204 51209',
        bio: 'Producing large-scale acoustic concerts and classical fusion festivals across Mumbai and Pune since 2015.'
      }
    },
    {
      eventCode: 'CONF-2026-02',
      name: 'Bengaluru Full-Stack & AI Summit 2026',
      venue: 'NIMHANS Convention Centre, Lakkasandra',
      city: 'Bengaluru',
      category: 'conference',
      dateTime: daysFromNow(14, 9),
      ticketPrice: 3499,
      seatsAvailable: 200,
      description:
        'Two-track engineering conference covering distributed Node.js systems, production MongoDB tuning, and practical AI tooling with Indian SaaS architects.',
      organizer: {
        name: 'Vikramaditya Rao',
        organization: 'NammaDev Guild',
        email: 'summit@nammadev.in',
        phone: '+91 99001 77421',
        bio: 'Community-led engineering collective hosting technical summits and hands-on coding days in Bengaluru.'
      }
    },
    {
      eventCode: 'SPRT-2026-03',
      name: 'Ahmedabad T20 Floodlight Clash',
      venue: 'Narendra Modi Stadium, Motera',
      city: 'Ahmedabad',
      category: 'sports',
      dateTime: daysFromNow(21, 19),
      ticketPrice: 1850,
      seatsAvailable: 45,
      description:
        'Prime evening T20 showdown in the West Pavilion Lower Tier with clear boundary sightlines, stadium entry gates opening 2 hours before first ball.',
      organizer: {
        name: 'Harshvardhan Patel',
        organization: 'WestZone Sports Hospitality',
        email: 'tickets@westzonesports.in',
        phone: '+91 98250 61890',
        bio: 'Official hospitality and fan-zone partner for marquee cricket and athletics fixtures in Gujarat.'
      }
    },
    {
      eventCode: 'THTR-2026-04',
      name: 'Dastangoi & The Glass Stage',
      venue: 'Prithvi Theatre, Juhu',
      city: 'Mumbai',
      category: 'theatre',
      dateTime: daysFromNow(10, 19),
      ticketPrice: 799,
      seatsAvailable: 8,
      description:
        'Intimate bilingual Hindi-English drama blending classical Dastangoi storytelling with live sarangi accompaniment in Prithvi Theatre’s iconic thrust stage.',
      organizer: {
        name: 'Meera Kapoor',
        organization: 'Katha Rangmanch Collective',
        email: 'stage@katharangmanch.in',
        phone: '+91 98112 34087',
        bio: 'Independent repertory group staging contemporary Indian theatre across Mumbai, Delhi, and Jaipur.'
      }
    },
    {
      eventCode: 'CONC-2026-05',
      name: 'Indiranagar Indie Unplugged',
      venue: 'The Courtyard Community, Shantinagar',
      city: 'Bengaluru',
      category: 'concert',
      dateTime: daysFromNow(5, 20),
      ticketPrice: 899,
      seatsAvailable: 0,
      description:
        'Stripped-down folk-rock and Carnatic-indie sets in an intimate garden amphitheatre. Strictly limited seating.',
      organizer: {
        name: 'Divya Krishnan',
        organization: 'Deccan Soundscapes',
        email: 'hello@deccansoundscapes.in',
        phone: '+91 98452 88310',
        bio: 'Curating independent singer-songwriter showcases and rooftop listening rooms across South India.'
      }
    },
    {
      eventCode: 'CONF-2026-06',
      name: 'TDD & Clean Architecture Workshop',
      venue: '91springboard, 100 Feet Road Indiranagar',
      city: 'Bengaluru',
      category: 'conference',
      dateTime: daysFromNow(28, 10),
      ticketPrice: 1299,
      seatsAvailable: 60,
      description:
        'Full-day practical bootcamp on Red-Green-Refactor workflows, contract testing in MERN, and domain modeling. Includes lunch and filter coffee.',
      organizer: {
        name: 'Siddharth Menon',
        organization: 'CraftCode India',
        email: 'workshops@craftcode.in',
        phone: '+91 97400 19283',
        bio: 'Software craftsmanship trainers helping Indian product teams adopt automated testing and clean architecture.'
      }
    },
    {
      eventCode: 'DEL-CONC-07',
      name: 'Raga & Resonance: Sitar Evening',
      venue: 'Kamani Auditorium, Mandi House',
      city: 'New Delhi',
      category: 'concert',
      dateTime: daysFromNow(9, 18),
      ticketPrice: 1199,
      seatsAvailable: 75,
      description:
        'Twilight Hindustani classical recital featuring evening ragas on sitar and Benares gharana tabla duet at Mandi House.',
      organizer: {
        name: 'Pandit Rajeev Mishra',
        organization: 'Sangeet Sabha Delhi',
        email: 'sabha@sangeetdelhi.org',
        phone: '+91 98104 77651',
        bio: 'Preserving and presenting classical music recitals in New Delhi for over three decades.'
      }
    },
    {
      eventCode: 'DEL-CONF-08',
      name: 'Bharat FinTech & SaaS Conclave',
      venue: 'Bharat Mandapam, Pragati Maidan',
      city: 'New Delhi',
      category: 'conference',
      dateTime: daysFromNow(18, 9),
      ticketPrice: 4999,
      seatsAvailable: 140,
      description:
        'National forum bringing together UPI infrastructure builders, enterprise ERP founders, and product leaders across India.',
      organizer: {
        name: 'Nikhil Malhotra',
        organization: 'IndiaStack Forum',
        email: 'desk@indiastackforum.in',
        phone: '+91 98188 45012',
        bio: 'Organizing policy-tech dialogues and enterprise software conferences in NCR.'
      }
    },
    {
      eventCode: 'HYD-THTR-09',
      name: 'Deccan Stand-Up & Improv Gala',
      venue: 'Shilpakala Vedika, Madhapur',
      city: 'Hyderabad',
      category: 'theatre',
      dateTime: daysFromNow(12, 19),
      ticketPrice: 699,
      seatsAvailable: 95,
      description:
        'Clean observational comedy and audience-driven improv night featuring five touring comics from Hyderabad, Mumbai, and Chennai.',
      organizer: {
        name: 'Farhan Siddiqui',
        organization: 'Banjara Laugh Club',
        email: 'bookings@banjaralaughs.in',
        phone: '+91 98490 33129',
        bio: 'Hyderabad’s premier live comedy and theatre production house.'
      }
    },
    {
      eventCode: 'MAA-SPRT-10',
      name: 'Chennai Pro Kabaddi Knockout',
      venue: 'Jawaharlal Nehru Indoor Stadium, Periyamet',
      city: 'Chennai',
      category: 'sports',
      dateTime: daysFromNow(16, 19),
      ticketPrice: 950,
      seatsAvailable: 64,
      description:
        'High-intensity indoor kabaddi double-header with courtside digital scoreboards and dedicated family stand seating.',
      organizer: {
        name: 'Karthik Subramanian',
        organization: 'Tamil Nadu Sports Events',
        email: 'care@tnsports.in',
        phone: '+91 98401 66789',
        bio: 'Managing arena operations and ticketing for kabaddi, badminton, and ISL matches across Tamil Nadu.'
      }
    },
    {
      eventCode: 'JAI-THTR-11',
      name: 'Jaipur Rangmanch Heritage Play',
      venue: 'Jawahar Kala Kendra, JLN Marg',
      city: 'Jaipur',
      category: 'theatre',
      dateTime: daysFromNow(24, 18),
      ticketPrice: 599,
      seatsAvailable: 35,
      description:
        'Folk-inspired Rajasthani stage production performed in the historic Charles Correa-designed courtyard at Jawahar Kala Kendra.',
      organizer: {
        name: 'Gayatri Rathore',
        organization: 'Marudhara Arts Foundation',
        email: 'arts@marudhara.in',
        phone: '+91 98290 54120',
        bio: 'Supporting Rajasthani stagecraft, puppetry, and heritage arts festivals in Jaipur.'
      }
    },
    {
      eventCode: 'PNQ-CONF-12',
      name: 'Pune Open Source & Cloud Meetup',
      venue: 'Balewadi High Street Auditorium, Baner',
      city: 'Pune',
      category: 'other',
      dateTime: daysFromNow(11, 10),
      ticketPrice: 499,
      seatsAvailable: 50,
      description:
        'Saturday lightning talks, Linux kernel demos, and career mentoring for Pune developers and engineering students.',
      organizer: {
        name: 'Sneha Joshi',
        organization: 'PuneFOSS Community',
        email: 'team@punefoss.org',
        phone: '+91 98220 91844',
        bio: 'Volunteer-run open-source developer community active in Pune since 2012.'
      }
    }
  ];

  const eventMap = {};
  for (const eventData of indianEvents) {
    const doc = await Event.findOneAndUpdate(
      { eventCode: eventData.eventCode },
      { $set: { ...eventData, createdBy: admin._id } },
      { upsert: true, new: true }
    );
    eventMap[eventData.eventCode] = doc;
  }

  const sampleComments = [
    {
      eventCode: 'CONC-2026-01',
      user: ananya._id,
      text: 'Attended last year at BKC and the open-air acoustics were crystal clear. Reaching by Metro Line 3 makes entry super smooth.',
      rating: 5
    },
    {
      eventCode: 'CONC-2026-01',
      user: kabir._id,
      text: 'Booked seats for my parents too. Does anyone know if gates open 60 minutes before showtime?',
      rating: 4
    },
    {
      eventCode: 'CONF-2026-02',
      user: aarav._id,
      text: 'The MongoDB indexing and Node.js architecture tracks look solid this year.',
      rating: 5
    },
    {
      eventCode: 'THTR-2026-04',
      user: ananya._id,
      text: 'Prithvi Theatre has no bad seats, and the Irish coffee at Prithvi Cafe before the 7 PM bell is a must.',
      rating: 5
    }
  ];

  for (const item of sampleComments) {
    const targetEvent = eventMap[item.eventCode];
    if (!targetEvent) continue;
    const count = await Comment.countDocuments({ event: targetEvent._id });
    if (count === 0) {
      await Comment.create({
        event: targetEvent._id,
        user: item.user,
        text: item.text,
        rating: item.rating
      });
    }
  }

  console.log('Seed completed: Indian demo users, 12 Indian events (INR), organizers, and sample comments ready.');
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
