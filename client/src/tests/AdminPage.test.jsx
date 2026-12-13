import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import AdminPage from '../pages/AdminPage';

const futureIso = new Date(Date.now() + 7 * 86400000).toISOString();

describe('AdminPage Analytics & Event Management', () => {
  beforeEach(() => {
    localStorage.setItem('eventpulse_token', 'fake-admin-jwt');
    vi.restoreAllMocks();
  });

  test('renders live INR revenue, tickets sold summary cards, and per-event sales metrics', async () => {
    global.fetch = vi.fn(async (url) => {
      if (url === '/api/auth/me') {
        return {
          ok: true,
          json: async () => ({
            user: { id: 'admin-1', name: 'Priya Nair', email: 'admin@eventpulse.com', role: 'admin' }
          })
        };
      }
      if (url === '/api/events/search?includePast=true') {
        return {
          ok: true,
          json: async () => ({
            events: [
              {
                id: 'evt-1',
                eventCode: 'CONC-2026-01',
                name: 'Mumbai Sangeet Live',
                venue: 'Jio World Garden, BKC',
                city: 'Mumbai',
                category: 'concert',
                dateTime: futureIso,
                ticketPrice: 2499,
                seatsAvailable: 118
              }
            ]
          })
        };
      }
      if (url === '/api/bookings/analytics') {
        return {
          ok: true,
          json: async () => ({
            summary: {
              confirmedBookings: 3,
              cancelledBookings: 1,
              totalTicketsSold: 7,
              totalRevenue: 17493
            },
            byEvent: [
              {
                eventId: 'evt-1',
                eventCode: 'CONC-2026-01',
                name: 'Mumbai Sangeet Live',
                ticketsSold: 7,
                revenue: 17493,
                confirmedBookings: 3
              }
            ]
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Mumbai Sangeet Live')).toBeInTheDocument();
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getAllByText(/₹\s?17,493/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/7 sold/i)).toBeInTheDocument();
  });
});
