const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Event = require('../src/models/Event');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./helpers/testDb');
const { createUserWithToken } = require('./helpers/authHelper');

function futureDate(daysAhead = 5) {
  return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
}

function pastDate(daysAgo = 2) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
}

describe('Bookings & Seat Management API', () => {
  let adminUser;
  let adminToken;
  let userA;
  let userAToken;
  let userBToken;

  beforeAll(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    const admin = await createUserWithToken({
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin'
    });
    const a = await createUserWithToken({
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user'
    });
    const b = await createUserWithToken({
      name: 'Bob',
      email: 'bob@example.com',
      role: 'user'
    });

    adminUser = admin.user;
    adminToken = admin.token;
    userA = a.user;
    userAToken = a.token;
    userBToken = b.token;
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  async function seedEvent(overrides = {}) {
    return Event.create({
      eventCode: overrides.eventCode || 'EVT-BOOK-1',
      name: overrides.name || 'Jazz Night',
      venue: overrides.venue || 'City Hall',
      category: overrides.category || 'concert',
      dateTime: overrides.dateTime || futureDate(5),
      ticketPrice: overrides.ticketPrice !== undefined ? overrides.ticketPrice : 50,
      seatsAvailable: overrides.seatsAvailable !== undefined ? overrides.seatsAvailable : 10,
      createdBy: adminUser._id
    });
  }

  describe('Authentication & Authorization', () => {
    test('rejects unauthenticated requests to booking endpoints with 401', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      expect((await request(app).post(`/api/events/${fakeId}/book`).send({ tickets: 1 })).status).toBe(401);
      expect((await request(app).post(`/api/events/${fakeId}/add-seats`).send({ seats: 10 })).status).toBe(401);
      expect((await request(app).get('/api/bookings/me')).status).toBe(401);
      expect((await request(app).post(`/api/bookings/${fakeId}/cancel`)).status).toBe(401);
    });

    test('forbids non-admin users from adding seats (403)', async () => {
      const event = await seedEvent();
      const res = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ seats: 25 });

      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/events/:id/book', () => {
    test('books tickets, decreases seatsAvailable, and snapshots totalPrice at booking time', async () => {
      const event = await seedEvent({ ticketPrice: 40, seatsAvailable: 12 });

      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          user: userA._id.toString(),
          tickets: 3,
          totalPrice: 120,
          status: 'confirmed',
          bookedAt: expect.any(String)
        })
      );
      expect(res.body.event.seatsAvailable).toBe(9);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.seatsAvailable).toBe(9);

      // Update ticketPrice later and ensure booking totalPrice remains 120
      await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 99 });

      const meRes = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userAToken}`);
      expect(meRes.body.bookings[0].totalPrice).toBe(120);
    });

    test('rejects invalid ticket counts (0, negative, fractional, non-numeric) without modifying seats', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      for (const badPayload of [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, { tickets: 'two' }, {}]) {
        const res = await request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${userAToken}`)
          .send(badPayload);

        expect(res.status).toBe(400);
      }

      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(10);
    });

    test('rejects booking when requested tickets exceed seatsAvailable without modifying seats', async () => {
      const event = await seedEvent({ seatsAvailable: 4 });

      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 5 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/seats/i);

      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(4);
    });

    test('rejects booking for an event whose dateTime has already passed', async () => {
      const pastEvent = await seedEvent({
        eventCode: 'PAST-BOOK',
        dateTime: pastDate(1),
        seatsAvailable: 20
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/past|started/i);

      const unchanged = await Event.findById(pastEvent._id);
      expect(unchanged.seatsAvailable).toBe(20);
    });

    test('prevents overselling under concurrent booking requests', async () => {
      const event = await seedEvent({ seatsAvailable: 5 });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${userAToken}`)
          .send({ tickets: 3 }),
        request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${userBToken}`)
          .send({ tickets: 3 })
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 400]);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.seatsAvailable).toBe(2);
    });

    test('returns 404 when booking a non-existent event', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/events/${fakeId}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    test('allows admin to add seats to an existing event', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(60);

      const updated = await Event.findById(event._id);
      expect(updated.seatsAvailable).toBe(60);
    });

    test('rejects invalid seat counts (0, negative, fractional) and missing events', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      for (const badPayload of [{ seats: 0 }, { seats: -5 }, { seats: 2.5 }, {}]) {
        const res = await request(app)
          .post(`/api/events/${event._id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(badPayload);
        expect(res.status).toBe(400);
      }

      const fakeId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app)
        .post(`/api/events/${fakeId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });
      expect(missingRes.status).toBe(404);
    });
  });

  describe('GET /api/bookings/me', () => {
    test('returns only the logged-in user bookings populated with event details', async () => {
      const event1 = await seedEvent({ eventCode: 'ME-1', name: 'Event One', seatsAvailable: 20 });
      const event2 = await seedEvent({ eventCode: 'ME-2', name: 'Event Two', seatsAvailable: 20 });

      await request(app)
        .post(`/api/events/${event1._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event2._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 1 });

      await request(app)
        .post(`/api/events/${event1._id}/book`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ tickets: 4 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(2);
      expect(res.body.bookings.every((b) => b.user === userA._id.toString())).toBe(true);
      expect(res.body.bookings[0].event).toEqual(
        expect.objectContaining({
          eventCode: 'ME-2',
          name: 'Event Two'
        })
      );
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    test('cancels a booking owned by the user before event starts and restores seats', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.booking.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('cancelled');
      expect(cancelRes.body.event.seatsAvailable).toBe(10);

      const refreshedEvent = await Event.findById(event._id);
      expect(refreshedEvent.seatsAvailable).toBe(10);
    });

    test('prevents cancelling a booking twice without double-returning seats', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 3 });
      const bookingId = bookRes.body.booking.id;

      await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userAToken}`);

      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(secondCancel.status).toBe(400);
      expect(secondCancel.body.message).toMatch(/already cancelled/i);

      const refreshedEvent = await Event.findById(event._id);
      expect(refreshedEvent.seatsAvailable).toBe(10);
    });

    test('forbids another user (including admin) from cancelling someone else booking', async () => {
      const event = await seedEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.booking.id;

      const byOtherUser = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userBToken}`);
      expect(byOtherUser.status).toBe(403);

      const byAdmin = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(byAdmin.status).toBe(403);

      const refreshedEvent = await Event.findById(event._id);
      expect(refreshedEvent.seatsAvailable).toBe(8);
    });

    test('rejects cancelling a booking once the event has started', async () => {
      const event = await seedEvent({ dateTime: futureDate(1), seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.booking.id;

      // Simulate time passing so the event is now in the past
      await Event.findByIdAndUpdate(event._id, { dateTime: pastDate(1) });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(cancelRes.status).toBe(400);
      expect(cancelRes.body.message).toMatch(/started|past/i);

      const refreshedEvent = await Event.findById(event._id);
      expect(refreshedEvent.seatsAvailable).toBe(8);
    });

    test('returns 404 when cancelling a non-existent booking', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/bookings/${fakeId}/cancel`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/bookings/:id', () => {
    test('returns full booking detail with event and organizer for the booking owner', async () => {
      const event = await Event.create({
        eventCode: 'DEL-DET-1',
        name: 'Delhi Literature Night',
        venue: 'India Habitat Centre',
        city: 'New Delhi',
        category: 'theatre',
        dateTime: futureDate(6),
        ticketPrice: 799,
        seatsAvailable: 40,
        organizer: {
          name: 'Meera Kapoor',
          organization: 'Dilli Rangmanch',
          email: 'meera@dillirangmanch.in',
          phone: '+91 98110 22334'
        },
        createdBy: adminUser._id
      });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 2 });

      const bookingId = bookRes.body.booking.id;

      const detailRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userAToken}`);

      expect(detailRes.status).toBe(200);
      expect(detailRes.body.booking).toEqual(
        expect.objectContaining({
          id: bookingId,
          tickets: 2,
          totalPrice: 1598,
          status: 'confirmed',
          event: expect.objectContaining({
            eventCode: 'DEL-DET-1',
            city: 'New Delhi',
            organizer: expect.objectContaining({
              name: 'Meera Kapoor',
              organization: 'Dilli Rangmanch'
            })
          })
        })
      );

      const forbiddenRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      expect(forbiddenRes.status).toBe(403);
    });
  });

  describe('GET /api/bookings/analytics', () => {
    test('rejects non-admin users with 403 and unauthenticated with 401', async () => {
      const noAuth = await request(app).get('/api/bookings/analytics');
      expect(noAuth.status).toBe(401);

      const nonAdmin = await request(app)
        .get('/api/bookings/analytics')
        .set('Authorization', `Bearer ${userAToken}`);
      expect(nonAdmin.status).toBe(403);
    });

    test('aggregates confirmed bookings, tickets sold, and revenue per event for admins', async () => {
      const evt1 = await seedEvent({ eventCode: 'ANA-1', ticketPrice: 1000, seatsAvailable: 50 });
      const evt2 = await seedEvent({ eventCode: 'ANA-2', ticketPrice: 500, seatsAvailable: 30 });

      // User A books 2 tickets on evt1 (₹2,000 confirmed)
      await request(app)
        .post(`/api/events/${evt1._id}/book`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ tickets: 2 });

      // User B books 3 tickets on evt1, then cancels (should NOT count in confirmed revenue)
      const cancelBook = await request(app)
        .post(`/api/events/${evt1._id}/book`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ tickets: 3 });

      await request(app)
        .post(`/api/bookings/${cancelBook.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${userBToken}`);

      // User B books 4 tickets on evt2 (₹2,000 confirmed)
      await request(app)
        .post(`/api/events/${evt2._id}/book`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ tickets: 4 });

      const res = await request(app)
        .get('/api/bookings/analytics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.summary).toEqual({
        confirmedBookings: 2,
        cancelledBookings: 1,
        totalTicketsSold: 6,
        totalRevenue: 4000
      });
      expect(res.body.byEvent).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            eventId: evt1._id.toString(),
            eventCode: 'ANA-1',
            ticketsSold: 2,
            revenue: 2000,
            confirmedBookings: 1
          }),
          expect.objectContaining({
            eventId: evt2._id.toString(),
            eventCode: 'ANA-2',
            ticketsSold: 4,
            revenue: 2000,
            confirmedBookings: 1
          })
        ])
      );
    });
  });
});
