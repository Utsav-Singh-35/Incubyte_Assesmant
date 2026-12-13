import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventCard from '../components/EventCard';

function futureIso(days = 5) {
  return new Date(Date.now() + days * 86400000).toISOString();
}

function pastIso(days = 2) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

function renderCard(event) {
  return render(
    <MemoryRouter>
      <EventCard event={event} />
    </MemoryRouter>
  );
}

describe('EventCard', () => {
  test('renders Indian INR pricing, city, and View More link to event detail page', () => {
    const event = {
      id: 'evt-1',
      eventCode: 'CONC-2026-01',
      name: 'Mumbai Sangeet & Symphony Live',
      venue: 'Jio World Garden, BKC',
      city: 'Mumbai',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 2499,
      seatsAvailable: 25
    };

    renderCard(event);

    expect(screen.getByText('Mumbai Sangeet & Symphony Live')).toBeInTheDocument();
    expect(screen.getByText('CONC-2026-01')).toBeInTheDocument();
    expect(screen.getByText(/Jio World Garden, BKC, Mumbai/)).toBeInTheDocument();
    expect(screen.getByText(/₹\s?2,499/)).toBeInTheDocument();
    expect(screen.getByText(/25 seats available/i)).toBeInTheDocument();

    const viewMoreLink = screen.getByRole('link', { name: /view more/i });
    expect(viewMoreLink).toHaveAttribute('href', '/events/evt-1');
    expect(screen.queryByRole('button', { name: /^book$/i })).not.toBeInTheDocument();
  });

  test('displays Sold Out status badge when seatsAvailable is 0 while keeping View More accessible', () => {
    const event = {
      id: 'evt-2',
      eventCode: 'CONC-2026-05',
      name: 'Indiranagar Indie Unplugged',
      venue: 'The Courtyard Community',
      city: 'Bengaluru',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 899,
      seatsAvailable: 0
    };

    renderCard(event);

    expect(screen.getByText(/sold out/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view more/i })).toHaveAttribute('href', '/events/evt-2');
  });

  test('displays Event Started status badge when event dateTime has passed', () => {
    const event = {
      id: 'evt-3',
      eventCode: 'PAST-01',
      name: 'Delhi Design Summit',
      venue: 'Bharat Mandapam',
      city: 'New Delhi',
      category: 'conference',
      dateTime: pastIso(1),
      ticketPrice: 1499,
      seatsAvailable: 50
    };

    renderCard(event);

    expect(screen.getByText(/event started/i)).toBeInTheDocument();
  });
});
