import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventCard from '../components/EventCard';

function futureIso(days = 5) {
  return new Date(Date.now() + days * 86400000).toISOString();
}

function pastIso(days = 2) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

describe('EventCard', () => {
  test('renders upcoming event details and enables Book button when seats are available', async () => {
    const user = userEvent.setup();
    const onBookClick = vi.fn();
    const event = {
      id: 'evt-1',
      eventCode: 'CONC-01',
      name: 'Indie Night',
      venue: 'Metro Hall',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 45,
      seatsAvailable: 25
    };

    render(<EventCard event={event} onBookClick={onBookClick} />);

    expect(screen.getByText('Indie Night')).toBeInTheDocument();
    expect(screen.getByText('CONC-01')).toBeInTheDocument();
    expect(screen.getByText('$45.00')).toBeInTheDocument();
    expect(screen.getByText(/25 seats available/i)).toBeInTheDocument();

    const bookBtn = screen.getByRole('button', { name: /book/i });
    expect(bookBtn).toBeEnabled();

    await user.click(bookBtn);
    expect(onBookClick).toHaveBeenCalledWith(event);
  });

  test('disables booking button when event is sold out', () => {
    const event = {
      id: 'evt-2',
      eventCode: 'SOLD-01',
      name: 'Sold Out Show',
      venue: 'Arena',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 80,
      seatsAvailable: 0
    };

    render(<EventCard event={event} onBookClick={vi.fn()} />);

    const btn = screen.getByRole('button', { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  test('disables booking button when event has already started', () => {
    const event = {
      id: 'evt-3',
      eventCode: 'PAST-01',
      name: 'Past Conference',
      venue: 'Center',
      category: 'conference',
      dateTime: pastIso(1),
      ticketPrice: 100,
      seatsAvailable: 50
    };

    render(<EventCard event={event} onBookClick={vi.fn()} />);

    const btn = screen.getByRole('button', { name: /event started/i });
    expect(btn).toBeDisabled();
  });
});
