const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./helpers/testDb');
const { createUserWithToken } = require('./helpers/authHelper');

function futureDate(daysAhead = 5) {
  return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();
}

function pastDate(daysAgo = 2) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Events API', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    const admin = await createUserWithToken({
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin'
    });
    const user = await createUserWithToken({
      name: 'Regular User',
      email: 'user@example.com',
      role: 'user'
    });
    adminToken = admin.token;
    userToken = user.token;
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('Authentication & Authorization', () => {
    test('rejects unauthenticated requests to protected event routes with 401', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      const listRes = await request(app).get('/api/events');
      const searchRes = await request(app).get('/api/events/search?name=rock');
      const createRes = await request(app).post('/api/events').send({});
      const updateRes = await request(app).put(`/api/events/${fakeId}`).send({});
      const deleteRes = await request(app).delete(`/api/events/${fakeId}`);

      expect(listRes.status).toBe(401);
      expect(searchRes.status).toBe(401);
      expect(createRes.status).toBe(401);
      expect(updateRes.status).toBe(401);
      expect(deleteRes.status).toBe(401);
    });

    test('forbids non-admin users from creating, updating, or deleting events (403)', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-100',
          name: 'Blocked Event',
          venue: 'Main Hall',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 50,
          seatsAvailable: 100
        });

      const updateRes = await request(app)
        .put(`/api/events/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' });

      const deleteRes = await request(app)
        .delete(`/api/events/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(createRes.status).toBe(403);
      expect(updateRes.status).toBe(403);
      expect(deleteRes.status).toBe(403);
    });
  });

  describe('POST /api/events', () => {
    test('allows admin to create an event with all required fields', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'conc-2026',
          name: 'Symphony Night',
          venue: 'Grand Opera House',
          category: 'Concert',
          dateTime: futureDate(10),
          ticketPrice: 75.5,
          seatsAvailable: 200
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          eventCode: 'CONC-2026',
          name: 'Symphony Night',
          venue: 'Grand Opera House',
          category: 'concert',
          ticketPrice: 75.5,
          seatsAvailable: 200
        })
      );
    });

    test('rejects duplicate eventCode (case-insensitive) with 409 Conflict', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CONF-01',
          name: 'Tech Summit',
          venue: 'Convention Center',
          category: 'conference',
          dateTime: futureDate(10),
          ticketPrice: 120,
          seatsAvailable: 150
        });

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'conf-01',
          name: 'Another Summit',
          venue: 'Hall B',
          category: 'conference',
          dateTime: futureDate(15),
          ticketPrice: 90,
          seatsAvailable: 80
        });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.message).toMatch(/event code/i);
    });

    test('rejects invalid event payload (negative price, fractional seats, missing fields)', async () => {
      const badSeats = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-1',
          name: 'Bad Seats',
          venue: 'Arena',
          category: 'sports',
          dateTime: futureDate(5),
          ticketPrice: 20,
          seatsAvailable: 5.5
        });
      expect(badSeats.status).toBe(400);

      const negPrice = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-2',
          name: 'Neg Price',
          venue: 'Arena',
          category: 'sports',
          dateTime: futureDate(5),
          ticketPrice: -10,
          seatsAvailable: 10
        });
      expect(negPrice.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    test('returns only upcoming events sorted ascending by dateTime', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'PAST-01',
          name: 'Past Show',
          venue: 'Old Club',
          category: 'concert',
          dateTime: pastDate(3),
          ticketPrice: 25,
          seatsAvailable: 40
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'LATER-01',
          name: 'Later Event',
          venue: 'Arena',
          category: 'sports',
          dateTime: futureDate(15),
          ticketPrice: 60,
          seatsAvailable: 100
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'SOON-01',
          name: 'Soon Event',
          venue: 'Theater',
          category: 'theatre',
          dateTime: futureDate(2),
          ticketPrice: 40,
          seatsAvailable: 50
        });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.map((e) => e.eventCode)).toEqual(['SOON-01', 'LATER-01']);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const sampleEvents = [
        {
          eventCode: 'ROCK-01',
          name: 'Indie Rock Live',
          venue: 'Blue Note Arena',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 45,
          seatsAvailable: 100
        },
        {
          eventCode: 'CONF-02',
          name: 'Cloud Architecture Conf',
          venue: 'Metro Convention Center',
          category: 'conference',
          dateTime: futureDate(12),
          ticketPrice: 180,
          seatsAvailable: 250
        },
        {
          eventCode: 'SPORT-01',
          name: 'City Derby Finals',
          venue: 'National Stadium',
          category: 'sports',
          dateTime: futureDate(25),
          ticketPrice: 95,
          seatsAvailable: 500
        },
        {
          eventCode: 'PAST-02',
          name: 'Past Rock Show',
          venue: 'Blue Note Arena',
          category: 'concert',
          dateTime: pastDate(5),
          ticketPrice: 45,
          seatsAvailable: 10
        }
      ];

      for (const evt of sampleEvents) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(evt);
      }
    });

    test('searches by name, venue, category, price range, and date range', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=rock')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.events.map((e) => e.eventCode)).toEqual(['ROCK-01']);

      const byVenue = await request(app)
        .get('/api/events/search?venue=convention')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.events.map((e) => e.eventCode)).toEqual(['CONF-02']);

      const byCategory = await request(app)
        .get('/api/events/search?category=sports')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events.map((e) => e.eventCode)).toEqual(['SPORT-01']);

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=50&maxPrice=150')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.events.map((e) => e.eventCode)).toEqual(['SPORT-01']);

      const byDateRange = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(futureDate(8))}&endDate=${encodeURIComponent(futureDate(20))}`
        )
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDateRange.status).toBe(200);
      expect(byDateRange.body.events.map((e) => e.eventCode)).toEqual(['CONF-02']);
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    test('updates event details and rejects conflicting eventCode', async () => {
      const first = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-A',
          name: 'Event A',
          venue: 'Venue A',
          category: 'theatre',
          dateTime: futureDate(6),
          ticketPrice: 30,
          seatsAvailable: 60
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-B',
          name: 'Event B',
          venue: 'Venue B',
          category: 'theatre',
          dateTime: futureDate(7),
          ticketPrice: 35,
          seatsAvailable: 70
        });

      const idA = first.body.event.id;

      // Updating own fields keeping EVT-A succeeds
      const okUpdate = await request(app)
        .put(`/api/events/${idA}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-A',
          name: 'Event A Updated',
          ticketPrice: 45
        });

      expect(okUpdate.status).toBe(200);
      expect(okUpdate.body.event.name).toBe('Event A Updated');
      expect(okUpdate.body.event.ticketPrice).toBe(45);

      // Updating eventCode to existing EVT-B fails with 409
      const conflictUpdate = await request(app)
        .put(`/api/events/${idA}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EVT-B' });

      expect(conflictUpdate.status).toBe(409);
      expect(conflictUpdate.body.message).toMatch(/event code/i);
    });

    test('deletes an event and returns 404 when missing', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DEL-01',
          name: 'Temporary Show',
          venue: 'Small Stage',
          category: 'theatre',
          dateTime: futureDate(4),
          ticketPrice: 20,
          seatsAvailable: 30
        });

      const eventId = created.body.event.id;

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(listRes.body.events).toHaveLength(0);

      const secondDel = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(secondDel.status).toBe(404);
    });
  });

  describe('GET /api/events/:id & Event Comments', () => {
    test('returns single event details including organizer and comments', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'MUM-CONC-99',
          name: 'Mumbai Classical Night',
          venue: 'NCPA Tata Theatre',
          city: 'Mumbai',
          category: 'concert',
          dateTime: futureDate(8),
          ticketPrice: 1499,
          seatsAvailable: 120,
          description: 'An evening of Hindustani classical music.',
          duration: '2 hrs 30 mins',
          language: 'Hindi / Hindustani',
          ageLimit: 'All Ages',
          highlights: ['Live sarangi accompaniment', 'Reserved auditorium seating'],
          schedule: [
            { time: '6:30 PM IST', activity: 'Doors open and foyer check-in' },
            { time: '7:00 PM IST', activity: 'Main classical concert begins' }
          ],
          venueGuide: {
            nearestTransit: 'Churchgate Railway Station (10 min walk)',
            gatePolicy: 'Entry closes 15 mins after curtain call',
            parking: 'Limited basement parking at NCPA Gate 2'
          },
          organizer: {
            name: 'Rohan Kulkarni',
            organization: 'Swaralaya Cultural Trust',
            email: 'rohan@swaralaya.in',
            phone: '+91 98201 44510',
            bio: 'Curating classical and indie concerts across Maharashtra since 2014.'
          }
        });

      const eventId = created.body.event.id;

      const commentRes = await request(app)
        .post(`/api/events/${eventId}/comments`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ text: 'Excited for the acoustic setup at NCPA!', rating: 5 });

      expect(commentRes.status).toBe(201);
      expect(commentRes.body.comment).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          text: 'Excited for the acoustic setup at NCPA!',
          rating: 5,
          user: expect.objectContaining({
            name: 'Regular User'
          })
        })
      );

      const detailRes = await request(app)
        .get(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(detailRes.status).toBe(200);
      expect(detailRes.body.event).toEqual(
        expect.objectContaining({
          eventCode: 'MUM-CONC-99',
          city: 'Mumbai',
          description: 'An evening of Hindustani classical music.',
          duration: '2 hrs 30 mins',
          language: 'Hindi / Hindustani',
          ageLimit: 'All Ages',
          highlights: ['Live sarangi accompaniment', 'Reserved auditorium seating'],
          schedule: [
            { time: '6:30 PM IST', activity: 'Doors open and foyer check-in' },
            { time: '7:00 PM IST', activity: 'Main classical concert begins' }
          ],
          venueGuide: {
            nearestTransit: 'Churchgate Railway Station (10 min walk)',
            gatePolicy: 'Entry closes 15 mins after curtain call',
            parking: 'Limited basement parking at NCPA Gate 2'
          },
          organizer: expect.objectContaining({
            name: 'Rohan Kulkarni',
            organization: 'Swaralaya Cultural Trust'
          })
        })
      );
      expect(detailRes.body.comments).toHaveLength(1);
      expect(detailRes.body.comments[0].text).toBe('Excited for the acoustic setup at NCPA!');
    });

    test('validates comment payload and returns 404 for missing event', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app)
        .get(`/api/events/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(missingRes.status).toBe(404);

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BLR-99',
          name: 'Dev Meetup',
          venue: 'Indiranagar',
          category: 'conference',
          dateTime: futureDate(6),
          ticketPrice: 499,
          seatsAvailable: 50
        });

      const badComment = await request(app)
        .post(`/api/events/${created.body.event.id}/comments`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ text: ' ', rating: 7 });
      expect(badComment.status).toBe(400);
    });

    test('allows comment author or admin to delete comment and forbids others', async () => {
      const other = await createUserWithToken({
        name: 'Other User',
        email: 'other@example.com',
        role: 'user'
      });

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DEL-COMM-1',
          name: 'Tech Talk',
          venue: 'T-Hub',
          category: 'conference',
          dateTime: futureDate(4),
          ticketPrice: 299,
          seatsAvailable: 40
        });
      const eventId = created.body.event.id;

      const cRes = await request(app)
        .post(`/api/events/${eventId}/comments`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ text: 'Looking forward to this session.' });
      const commentId = cRes.body.comment.id;

      const forbiddenDel = await request(app)
        .delete(`/api/events/${eventId}/comments/${commentId}`)
        .set('Authorization', `Bearer ${other.token}`);
      expect(forbiddenDel.status).toBe(403);

      const authorDel = await request(app)
        .delete(`/api/events/${eventId}/comments/${commentId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(authorDel.status).toBe(200);
    });
  });
});
