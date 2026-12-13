import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';

const futureIso = new Date(Date.now() + 7 * 86400000).toISOString();

function renderWithRouter(initialEntries = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Frontend User Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test('logs in user, displays upcoming events, and books tickets via modal', async () => {
    const user = userEvent.setup();
    const sampleEvent = {
      id: 'evt-100',
      eventCode: 'JAZZ-01',
      name: 'Blue Note Jazz',
      venue: 'Downtown Club',
      category: 'concert',
      dateTime: futureIso,
      ticketPrice: 50,
      seatsAvailable: 10
    };

    global.fetch = vi.fn(async (url, opts) => {
      if (url === '/api/auth/login') {
        return {
          ok: true,
          json: async () => ({
            token: 'fake-jwt',
            user: { id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' }
          })
        };
      }
      if (url === '/api/events') {
        return {
          ok: true,
          json: async () => ({ events: [sampleEvent] })
        };
      }
      if (url === '/api/events/evt-100/book' && opts?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            booking: { id: 'b1', tickets: 2, totalPrice: 100, status: 'confirmed' },
            event: { ...sampleEvent, seatsAvailable: 8 }
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
    });

    renderWithRouter(['/login']);

    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Blue Note Jazz')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^book$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByText('$100.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/8 seats left/i)).toBeInTheDocument();
    });
  });

  test('displays My Bookings and cancels an active upcoming booking', async () => {
    const user = userEvent.setup();
    localStorage.setItem('eventpulse_token', 'fake-jwt');

    const bookingItem = {
      id: 'b-200',
      tickets: 3,
      totalPrice: 150,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      event: {
        id: 'evt-200',
        eventCode: 'CONF-99',
        name: 'Cloud Summit',
        venue: 'Expo Center',
        dateTime: futureIso
      }
    };

    global.fetch = vi.fn(async (url, opts) => {
      if (url === '/api/auth/me') {
        return {
          ok: true,
          json: async () => ({
            user: { id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' }
          })
        };
      }
      if (url === '/api/bookings/me') {
        return {
          ok: true,
          json: async () => ({ bookings: [bookingItem] })
        };
      }
      if (url === '/api/bookings/b-200/cancel' && opts?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            booking: { ...bookingItem, status: 'cancelled', cancelledAt: new Date().toISOString() },
            event: bookingItem.event
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
    });

    renderWithRouter(['/bookings']);

    expect(await screen.findByText('Cloud Summit')).toBeInTheDocument();
    expect(screen.getByText('$150.00')).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: /^cancel$/i });
    await user.click(cancelBtn);

    expect(await screen.findByText('cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^cancel$/i })).not.toBeInTheDocument();
  });
});
