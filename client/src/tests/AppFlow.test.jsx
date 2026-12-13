import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';

const futureIso = new Date(Date.now() + 7 * 86400000).toISOString();

function renderWithRouter(initialEntries = ['/bookings']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('MyBookingsPage Detail Selection & Cancellation', () => {
  beforeEach(() => {
    localStorage.setItem('eventpulse_token', 'fake-jwt');
    vi.restoreAllMocks();
  });

  test('displays bookings, shows selected booking full detail, and cancels an active booking', async () => {
    const user = userEvent.setup();

    const booking1 = {
      id: 'b-101',
      tickets: 2,
      totalPrice: 4998,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      event: {
        id: 'evt-1',
        eventCode: 'CONC-2026-01',
        name: 'Mumbai Sangeet Live',
        venue: 'Jio World Garden, BKC',
        city: 'Mumbai',
        category: 'concert',
        ticketPrice: 2499,
        dateTime: futureIso,
        organizer: {
          name: 'Rohan Kulkarni',
          organization: 'Swaralaya Live',
          email: 'events@swaralayalive.in',
          phone: '+91 98204 51209'
        }
      }
    };

    const booking2 = {
      id: 'b-102',
      tickets: 1,
      totalPrice: 1299,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      event: {
        id: 'evt-2',
        eventCode: 'CONF-2026-06',
        name: 'TDD & Clean Architecture Workshop',
        venue: '91springboard Indiranagar',
        city: 'Bengaluru',
        category: 'conference',
        ticketPrice: 1299,
        dateTime: futureIso,
        organizer: {
          name: 'Siddharth Menon',
          organization: 'CraftCode India',
          email: 'workshops@craftcode.in',
          phone: '+91 97400 19283'
        }
      }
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
      if (url === '/api/bookings/me') {
        return {
          ok: true,
          json: async () => ({ bookings: [booking1, booking2] })
        };
      }
      if (url === '/api/bookings/b-102/cancel' && opts?.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            booking: { ...booking2, status: 'cancelled', cancelledAt: new Date().toISOString() },
            event: booking2.event
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
    });

    renderWithRouter(['/bookings']);

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Mumbai Sangeet Live' })
    ).toBeInTheDocument();
    expect(screen.getByText('TDD & Clean Architecture Workshop')).toBeInTheDocument();

    // Select the second booking to inspect its full details
    await user.click(screen.getByRole('button', { name: /TDD & Clean Architecture Workshop/i }));

    await waitFor(() => {
      expect(screen.getByText('Siddharth Menon')).toBeInTheDocument();
      expect(screen.getByText('CraftCode India')).toBeInTheDocument();
      expect(screen.getByText(/b-102/i)).toBeInTheDocument();
    });

    // Open Printable E-Ticket Pass with QR code
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    await user.click(screen.getByRole('button', { name: /e-ticket pass/i }));
    expect(await screen.findByRole('dialog', { name: /e-ticket pass/i })).toBeInTheDocument();
    expect(await screen.findByLabelText(/ticket qr code/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /print \/ save pass/i }));
    expect(printSpy).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /close pass/i }));

    // Cancel from the detail pane
    const cancelBtn = screen.getByRole('button', { name: /cancel booking/i });
    await user.click(cancelBtn);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
    });
  });
});
