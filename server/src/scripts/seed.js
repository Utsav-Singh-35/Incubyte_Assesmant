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
      duration: '3 hrs',
      language: 'Hindi / English',
      ageLimit: 'All Ages',
      description:
        'An open-air acoustic and orchestral evening uniting timeless Indian film melodies with a 28-piece chamber ensemble under the BKC skyline.\n\nGuests enjoy tiered acoustic lawn seating, curated artisanal food pavilions, and a dedicated sunset classical prelude before the main symphony set.',
      highlights: [
        '28-piece live chamber orchestra & Indian percussionists',
        'Tiered open-air lawn seating with clear stage sightlines',
        'Artisanal Mumbai street-food & filter-coffee courtyard',
        'Step-free wheelchair and senior citizen seating access'
      ],
      schedule: [
        { time: '6:15 PM IST', activity: 'Gates open at BKC Entrance 2 and wristband check-in' },
        { time: '7:00 PM IST', activity: 'Acoustic flute and santoor sunset prelude' },
        { time: '7:45 PM IST', activity: 'Main Sangeet & Symphony Orchestra showcase' },
        { time: '9:30 PM IST', activity: 'Grand finale medley and curtain call' }
      ],
      venueGuide: {
        nearestTransit: 'BKC Metro Line 3 Station (5 min walk) / Bandra Local Station (12 min auto)',
        gatePolicy: 'Carry your EventPulse booking Ref ID and a valid government photo ID.',
        parking: 'Multi-level paid parking available at Jio World Drive basement.'
      },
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
      duration: '8 hrs (Full Day)',
      language: 'English',
      ageLimit: '18+ Years',
      description:
        'A single-day two-track engineering summit focused on production Node.js architecture, MongoDB indexing at scale, and deterministic testing practices across Indian SaaS teams.\n\nEvery ticket includes all keynote sessions, hands-on architecture clinics, South Indian breakfast, and working lunch.',
      highlights: [
        '12 deep-dive technical talks by principal engineers',
        'Live architecture clinic & MongoDB query-tuning booth',
        'South Indian breakfast, Darshini filter coffee & lunch included',
        'Digital participation certificate & open-source swag kit'
      ],
      schedule: [
        { time: '8:30 AM IST', activity: 'Badge pickup, breakfast & networking' },
        { time: '9:30 AM IST', activity: 'Opening Keynote: Resilient MERN Systems at Scale' },
        { time: '1:00 PM IST', activity: 'Lunch & Lightning Demos in Atrium Hall' },
        { time: '4:30 PM IST', activity: 'Closing Panel & Q&A with Engineering Leaders' }
      ],
      venueGuide: {
        nearestTransit: 'Lalbagh Metro Green Line (10 min cab) / Dairy Circle BMTC Hub',
        gatePolicy: 'Bring laptops if joining afternoon hands-on clinics; badge check at Auditorium Lobby.',
        parking: 'Dedicated two-wheeler and four-wheeler surface parking inside NIMHANS campus.'
      },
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
      duration: '4 hrs',
      language: 'English / Hindi Commentary',
      ageLimit: 'All Ages (3+ require ticket)',
      description:
        'Experience high-voltage T20 cricket under the floodlights in the West Pavilion Lower Tier at Narendra Modi Stadium.\n\nLower-tier seats offer unobstructed square-of-the-wicket sightlines, easy concourse refreshment access, and shaded pre-match fan zone activities.',
      highlights: [
        'West Pavilion Lower Tier reserved seating with clear sightlines',
        'Pre-match boundary-side fan zone & jersey customization stall',
        'Complimentary drinking water refill stations on every concourse',
        'Direct skywalk connectivity to Motera Metro Station'
      ],
      schedule: [
        { time: '5:30 PM IST', activity: 'Stadium Turnstiles (Gate 4 & 5) open for spectators' },
        { time: '7:00 PM IST', activity: 'Pitch report, toss & team warm-ups' },
        { time: '7:30 PM IST', activity: 'First ball bowled under floodlights' },
        { time: '11:15 PM IST', activity: 'Post-match presentation ceremony' }
      ],
      venueGuide: {
        nearestTransit: 'Motera Stadium Metro Station (Red Line, 3 min walk via Skywalk)',
        gatePolicy: 'Power banks, coins, and outside bottles are not permitted inside stands.',
        parking: 'Pre-booked spectator parking zones P2 and P3 off Sabarmati-Gandhinagar Highway.'
      },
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
      duration: '1 hr 45 mins (No Interval)',
      language: 'Hindi / Hindustani',
      ageLimit: '12+ Years',
      description:
        'An intimate theatrical experience blending classical Dastangoi oral storytelling with live sarangi accompaniment on Prithvi Theatre’s iconic thrust stage.\n\nAudience members sit close to the performers for an unamplified, deeply expressive evening followed by an informal cast talkback in the courtyard.',
      highlights: [
        'Performed live without microphones on Prithvi’s thrust stage',
        'Original live sarangi and tabla underscore',
        '15-minute post-show Q&A with the playwright & cast',
        'Access to Prithvi Cafe courtyard before the curtain bell'
      ],
      schedule: [
        { time: '6:45 PM IST', activity: 'Courtyard seating & ticket check near Box Office' },
        { time: '7:20 PM IST', activity: 'First theatre bell & auditorium doors open' },
        { time: '7:30 PM IST', activity: 'Curtain up (strict no-late-entry policy)' },
        { time: '9:15 PM IST', activity: 'Cast interaction at the foyer' }
      ],
      venueGuide: {
        nearestTransit: 'Vile Parle Western Railway Station (15 min auto) / DN Nagar Metro',
        gatePolicy: 'Prithvi enforces a strict zero-late-entry policy once the 7:30 PM bell rings.',
        parking: 'Street and paid valet parking along Janki Kutir Lane.'
      },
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
      duration: '2 hrs 15 mins',
      language: 'English / Kannada / Hindi',
      ageLimit: '16+ Years',
      description:
        'Stripped-down folk-rock and Carnatic-indie sets hosted in an open-sky heritage courtyard in central Bengaluru.\n\nThree independent songwriting duos share unreleased acoustic arrangements in an unhurried, phone-free listening room atmosphere.',
      highlights: [
        'Three curated Indian indie & Carnatic-folk acts',
        'Intimate courtyard amphitheatre capped at 90 guests',
        'Handcrafted kombucha & artisanal gelato counter on site',
        'Signed lyric zine included for all attendees'
      ],
      schedule: [
        { time: '7:30 PM IST', activity: 'Courtyard doors open & acoustic soundcheck finish' },
        { time: '8:00 PM IST', activity: 'Opening solo set (Kannada-indie folk)' },
        { time: '8:50 PM IST', activity: 'Headliner acoustic duo set' },
        { time: '10:00 PM IST', activity: 'Collaborative encore jam' }
      ],
      venueGuide: {
        nearestTransit: 'MG Road Metro Purple Line (10 min cab via Double Road)',
        gatePolicy: 'Flash photography is disabled during sets to preserve the listening room vibe.',
        parking: 'Two-wheeler bays on site; ride-share drop-off recommended for cars.'
      },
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
      duration: '6 hrs',
      language: 'English',
      ageLimit: '18+ Years',
      description:
        'A hands-on, laptop-first coding bootcamp focused on Red-Green-Refactor discipline, Express API contract testing with Jest & Supertest, and SOLID refactoring patterns.\n\nParticipants pair on realistic booking & concurrency problems and leave with a tested reference template.',
      highlights: [
        'Live Red-Green-Refactor pairing exercises on Node & React',
        'Concurrency & MongoDB atomic transaction deep-dive',
        'Working lunch, unlimited specialty tea & filter coffee',
        'Code review feedback from senior CraftCode mentors'
      ],
      schedule: [
        { time: '9:45 AM IST', activity: 'Registration & dev environment check' },
        { time: '10:30 AM IST', activity: 'Module 1: API Contract Testing with Jest & Supertest' },
        { time: '1:30 PM IST', activity: 'Lunch break & architecture Q&A' },
        { time: '2:30 PM IST', activity: 'Module 2: Atomic Bookings & React Testing Library' }
      ],
      venueGuide: {
        nearestTransit: 'Indiranagar Metro Station (4 min walk along 100 Feet Road)',
        gatePolicy: 'Bring your own laptop with Node.js 18+ installed; high-speed Wi-Fi provided.',
        parking: 'Basement two-wheeler parking & nearby BDA complex car parking.'
      },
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
      duration: '2 hrs 15 mins',
      language: 'Instrumental / Hindi Announcements',
      ageLimit: 'All Ages',
      description:
        'A serene twilight Hindustani classical recital featuring Raga Yaman and Raga Bihag on sitar accompanied by a Benares gharana tabla duet.\n\nKamani Auditorium’s wood-paneled acoustics preserve every subtle meend and taan without harsh amplification.',
      highlights: [
        'Traditional 90-minute evening raga exploration on sitar',
        'Benares gharana tabla solo & jugalbandi finale',
        'Natural wood-paneled concert hall acoustics',
        'Printed raga listener notes distributed at entry'
      ],
      schedule: [
        { time: '6:00 PM IST', activity: 'Foyer doors open & programme booklet pickup' },
        { time: '6:30 PM IST', activity: 'Opening invocatory solo & tabla accompaniment' },
        { time: '7:15 PM IST', activity: 'Main Raga recital & rhythmic crescendo' },
        { time: '8:45 PM IST', activity: 'Evening concludes with Thumri' }
      ],
      venueGuide: {
        nearestTransit: 'Mandi House Metro Station (Blue/Violet Line, 2 min walk)',
        gatePolicy: 'Please keep mobile phones on silent mode inside the main hall.',
        parking: 'Public MCD parking lot adjacent to Copernicus Marg.'
      },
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
      duration: '9 hrs',
      language: 'English / Hindi',
      ageLimit: '18+ Years',
      description:
        'India’s flagship product and payments leadership forum inside the iconic Bharat Mandapam complex.\n\nCovers UPI global rails, ONDC commerce interoperability, enterprise SaaS compliance, and founder fireside chats across three dedicated stages.',
      highlights: [
        '3 parallel tracks: Payments, B2B SaaS, and DPI Infrastructure',
        '40+ product & startup showcase kiosks in Exhibition Hall',
        'Curated North Indian executive buffet lunch & high tea',
        'Founder matchmaking lounge included with pass'
      ],
      schedule: [
        { time: '8:45 AM IST', activity: 'Security badge verification & morning tea' },
        { time: '9:30 AM IST', activity: 'Plenary: Scaling Digital Public Infrastructure' },
        { time: '1:00 PM IST', activity: 'Executive Networking Lunch' },
        { time: '3:30 PM IST', activity: 'SaaS Breakout Panels & Closing Keynote' }
      ],
      venueGuide: {
        nearestTransit: 'Supreme Court Metro Station (Blue Line, Gate 10 entry)',
        gatePolicy: 'Government photo ID matching attendee registration name is mandatory at Bharat Mandapam.',
        parking: 'Underground convention parking accessible via Bhairon Marg tunnel.'
      },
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
      duration: '2 hrs',
      language: 'English / Hindi / Telugu',
      ageLimit: '16+ Years',
      description:
        'A high-energy stand-up comedy and audience-driven improv night featuring five touring comedians from Hyderabad, Mumbai, and Chennai.\n\nExpect sharp everyday storytelling, live audience prompts, and zero recycled material inside HITEC City’s flagship auditorium.',
      highlights: [
        '5 touring comedians performing fresh 20-minute sets',
        'Live unscripted crowd-work & Deccan improv finale',
        'Tiered auditorium seating with full AC comfort',
        'Irani chai & snack kiosk open during intermission'
      ],
      schedule: [
        { time: '7:00 PM IST', activity: 'Auditorium doors open & seat allocation' },
        { time: '7:30 PM IST', activity: 'Host warm-up & opening comic sets' },
        { time: '8:30 PM IST', activity: '15-minute chai intermission' },
        { time: '8:45 PM IST', activity: 'Headliner set & improv finale' }
      ],
      venueGuide: {
        nearestTransit: 'HITEC City Metro Station (Blue Line, 4 min walk)',
        gatePolicy: 'Video recording of comedy sets is strictly prohibited.',
        parking: 'Ample paved parking inside Shilpakala Vedika compound.'
      },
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
      duration: '3 hrs 30 mins',
      language: 'Tamil / English Arena Commentary',
      ageLimit: 'All Ages',
      description:
        'High-intensity indoor kabaddi double-header featuring rapid-fire 40-minute knockout clashes, courtside digital scoreboards, and dedicated family stand seating.\n\nAir-conditioned indoor arena seating keeps every raid, super tackle, and do-or-die point up close.',
      highlights: [
        'Back-to-back knockout fixtures under one ticket',
        'Air-conditioned indoor arena with courtside LED replay screen',
        'Dedicated family-friendly East Stand seating',
        'Half-time cultural percussion showcase'
      ],
      schedule: [
        { time: '6:30 PM IST', activity: 'Stadium gates open & fan face-painting zone' },
        { time: '7:30 PM IST', activity: 'Match 1 Kickoff (Knockout Quarterfinal)' },
        { time: '8:45 PM IST', activity: 'Halftime drum showcase & fan contest' },
        { time: '9:15 PM IST', activity: 'Match 2 Kickoff (Main Event Clash)' }
      ],
      venueGuide: {
        nearestTransit: 'Chennai Central Metro / Park Town MRTS (5 min walk)',
        gatePolicy: 'Carry digital or printed Ref ID; bags larger than backpacks are checked at Gate 2.',
        parking: 'Corporation parking lot opposite Ripon Building.'
      },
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
      duration: '2 hrs',
      language: 'Hindi / Rajasthani Folk',
      ageLimit: 'All Ages',
      description:
        'A vibrant Rajasthani folk-drama staged inside the open-air courtyard at Charles Correa’s iconic Jawahar Kala Kendra.\n\nBlends traditional Maand vocals, live dholak and kamaycha folk music, and vibrant handloom costume design.',
      highlights: [
        'Staged in JKK’s heritage red-sandstone open courtyard',
        'Live Maand vocals with kamaycha & dholak musicians',
        'Handcrafted puppetry prelude for families & children',
        'Traditional kulhad masala chai stall at the Shilpgram gate'
      ],
      schedule: [
        { time: '6:00 PM IST', activity: 'Courtyard seating opens & folk puppetry prelude' },
        { time: '6:30 PM IST', activity: 'Act I: Tales of Marudhara' },
        { time: '7:30 PM IST', activity: 'Short intermission & kulhad chai break' },
        { time: '7:45 PM IST', activity: 'Act II & musical folk finale' }
      ],
      venueGuide: {
        nearestTransit: 'JLN Marg / Gandhi Nagar Railway Station (8 min auto)',
        gatePolicy: 'Open-air evening seating; light shawl recommended during December evenings.',
        parking: 'Free spectator parking along JKK Main Gate lawn.'
      },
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
      duration: '4 hrs',
      language: 'English / Marathi Q&A',
      ageLimit: 'All Ages',
      description:
        'A Saturday community gathering for Pune developers, students, and open-source maintainers featuring practical lightning talks, live Linux & Docker debugging demos, and peer resume/architecture reviews.',
      highlights: [
        '6 crisp 20-minute lightning talks by Pune maintainers',
        'Open-source first-PR mentoring table for students',
        'Chai, poha breakfast & networking terrace',
        'Community sticker pack & direct Discord invite'
      ],
      schedule: [
        { time: '10:00 AM IST', activity: 'Morning poha, chai & introductions' },
        { time: '10:30 AM IST', activity: 'Lightning Talks: Containers, Postgres & React' },
        { time: '12:30 PM IST', activity: 'Open-source mentoring & architecture clinics' },
        { time: '2:00 PM IST', activity: 'Wrap-up & group photo' }
      ],
      venueGuide: {
        nearestTransit: 'Balewadi Phata PMPML Stop (3 min walk) / Baner Road',
        gatePolicy: 'Open to working developers, students, and hobbyists; carry student/company ID if any.',
        parking: 'Basement visitor parking at Balewadi High Street.'
      },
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
      text: 'Booked seats for my parents too. Great to see step-free seating listed in the highlights.',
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
      text: 'Prithvi Theatre has no bad seats, and the Irish coffee at Prithvi Cafe before the 7:30 PM bell is a must.',
      rating: 5
    },
    {
      eventCode: 'MAA-SPRT-10',
      user: kabir._id,
      text: 'Coming via Chennai Central Metro! Both knockout games under one ticket is awesome value.',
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

  console.log('Seed completed: 12 Indian events with full descriptions, schedules, highlights, and transit guides.');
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
