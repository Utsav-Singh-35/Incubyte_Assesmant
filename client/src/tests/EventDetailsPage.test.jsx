import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import EventDetailsPage from '../pages/EventDetailsPage';

const futureIso = new Date(Date.now() + 7 * 86400000).toISOString();

function renderDetailsPage(eventId = 'evt-100') {
  return render(
    <MemoryRouter initialEntries={[`/events/${eventId}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/events/:id" element={<EventDetailsPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('EventDetailsPage', () => {
  beforeEach(() => {
    localStorage.setItem('eventpulse_token', 'fake-jwt');
    vi.restoreAllMocks();
  });

  test('renders event details, organizer profile, comments, and handles ticket booking', async () => {
    const user = userEvent.setup();
    const sampleEvent = {
      id: 'evt-100',
      eventCode: 'MUM-CONC-01',
      name: 'Mumbai Sangeet Live',
      venue: 'Jio World Garden, BKC',
      city: 'Mumbai',
      category: 'concert',
      dateTime: futureIso,
      ticketPrice: 1500,
      seatsAvailable: 10,
      description: 'Open-air evening concert in BKC.',
      duration: '3 hours',
      language: 'Hindi / English',
      ageLimit: 'All Ages',
      highlights: ['28-piece chamber orchestra', 'Covered acoustic lawn seating'],
      schedule: [
        { time: '6:30 PM IST', activity: 'Gates open at Jio World Garden' },
        { time: '7:30 PM IST', activity: 'Main symphony performance' }
      ],
      venueGuide: {
        nearestTransit: 'BKC Metro Line 3 Station (5 min walk)',
        gatePolicy: 'Carry government photo ID alongside your booking Ref ID',
        parking: 'Valet and multi-level parking available at Jio World Drive'
      },
      organizer: {
        name: 'Rohan Kulkarni',
        organization: 'Swaralaya Live',
        email: 'rohan@swaralaya.in',
        phone: '+91 98204 51209',
        bio: 'Curating live music across Maharashtra.'
      }
    };

    const initialComment = {
      id: 'c-1',
      text: 'Great acoustic venue!',
      rating: 5,
      createdAt: new Date().toISOString(),
      user: { id: 'u2', name: 'Ananya Deshmukh' }
    };

    global.fetch = vi.fn(async (url, opts) => {
      if (url === '/api/auth/me') {
        return {
          ok: true,
          json: async () => ({
            user: { id: 'u1', name: 'Aarav Sharma', email: 'user@eventpulse.com', role: 'user' }
          })
        };
      }
      if (url === '/api/events/evt-100') {
        return {
          ok: true,
          json: async () => ({ event: sampleEvent, comments: [initialComment] })
        };
      }
      if (url === '/api/events/evt-100/book' && opts?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            booking: { id: 'b-1', tickets: 2, totalPrice: 3000, status: 'confirmed' },
            event: { ...sampleEvent, seatsAvailable: 8 }
          })
        };
      }
      if (url === '/api/events/evt-100/comments' && opts?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            comment: {
              id: 'c-2',
              text: 'Cannot wait for the show!',
              rating: 5,
              createdAt: new Date().toISOString(),
              user: { id: 'u1', name: 'Aarav Sharma' }
            }
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
    });

    renderDetailsPage('evt-100');

    expect(await screen.findByText('Mumbai Sangeet Live')).toBeInTheDocument();
    expect(screen.getByText('Open-air evening concert in BKC.')).toBeInTheDocument();
    expect(screen.getByText('3 hours')).toBeInTheDocument();
    expect(screen.getByText('Hindi / English')).toBeInTheDocument();
    expect(screen.getByText('All Ages')).toBeInTheDocument();
    expect(screen.getByText('28-piece chamber orchestra')).toBeInTheDocument();
    expect(screen.getByText('Gates open at Jio World Garden')).toBeInTheDocument();
    expect(screen.getByText('BKC Metro Line 3 Station (5 min walk)')).toBeInTheDocument();
    expect(screen.getByText('Rohan Kulkarni')).toBeInTheDocument();
    expect(screen.getByText('Swaralaya Live')).toBeInTheDocument();
    expect(screen.getByText('Great acoustic venue!')).toBeInTheDocument();

    // Book 2 tickets
    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByText(/₹\s?3,000/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^book$/i }));

    await waitFor(() => {
      expect(screen.getByText(/only 8 seats left/i)).toBeInTheDocument();
    });

    // Post a new comment
    await user.type(screen.getByLabelText(/add a comment/i), 'Cannot wait for the show!');
    await user.click(screen.getByRole('button', { name: /post comment/i }));

    expect(await screen.findByText('Cannot wait for the show!')).toBeInTheDocument();
  });

  test('disables Book button on EventDetailsPage when event is sold out', async () => {
    const soldOutEvent = {
      id: 'evt-sold',
      eventCode: 'SOLD-IN',
      name: 'Sold Out Show',
      venue: 'Prithvi Theatre',
      city: 'Mumbai',
      category: 'theatre',
      dateTime: futureIso,
      ticketPrice: 799,
      seatsAvailable: 0,
      description: 'Housefull show.',
      organizer: { name: 'Meera Kapoor', organization: 'Katha Rangmanch' }
    };

    global.fetch = vi.fn(async (url) => {
      if (url === '/api/auth/me') {
        return {
          ok: true,
          json: async () => ({
            user: { id: 'u1', name: 'Aarav Sharma', email: 'user@eventpulse.com', role: 'user' }
          })
        };
      }
      if (url === '/api/events/evt-sold') {
        return {
          ok: true,
          json: async () => ({ event: soldOutEvent, comments: [] })
        };
      }
      return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
    });

    renderDetailsPage('evt-sold');

    const disabledBtn = await screen.findByRole('button', { name: /sold out/i });
    expect(disabledBtn).toBeDisabled();
  });
});
