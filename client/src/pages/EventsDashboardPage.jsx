import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, RotateCcw, CheckCircle2, CalendarX2 } from 'lucide-react';
import { eventsApi } from '../api/client';
import EventCard from '../components/EventCard';
import BookModal from '../components/BookModal';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: ''
};

export default function EventsDashboardPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadEvents = useCallback(async (activeFilters = INITIAL_FILTERS) => {
    setLoading(true);
    setError('');
    try {
      const hasFilters = Object.values(activeFilters).some((v) => String(v).trim() !== '');
      const data = hasFilters
        ? await eventsApi.search(activeFilters)
        : await eventsApi.listUpcoming();
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message || 'Failed to load upcoming events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents(INITIAL_FILTERS);
  }, [loadEvents]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadEvents(filters);
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    loadEvents(INITIAL_FILTERS);
  }

  async function handleBookConfirm(eventId, tickets) {
    const result = await eventsApi.book(eventId, tickets);
    setEvents((prev) =>
      prev.map((evt) => (evt.id === eventId ? result.event : evt))
    );
    setToast(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for "${result.event.name}"!`);
    setTimeout(() => setToast(''), 5000);
  }

  const totalSeats = events.reduce((sum, evt) => sum + (evt.seatsAvailable || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <section className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-100">
              Upcoming Experiences
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Discover &amp; Book Live Events
            </h1>
            <p className="mt-2 max-w-xl text-sm text-indigo-100">
              Filter concerts, conferences, sports, and theatre shows by venue, date, or price and
              lock in your seats instantly.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="rounded-2xl bg-white/15 px-5 py-3 backdrop-blur">
              <p className="text-xs text-indigo-100">Upcoming Events</p>
              <p className="text-2xl font-extrabold">{events.length}</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-5 py-3 backdrop-blur">
              <p className="text-xs text-indigo-100">Seats Open</p>
              <p className="text-2xl font-extrabold">{totalSeats}</p>
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* Search & Filter Controls */}
      <form
        onSubmit={handleSearchSubmit}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
            <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
            Search &amp; Filter Events
          </h2>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            aria-label="Search by event name"
            placeholder="Event name..."
            value={filters.name}
            onChange={(e) => handleFilterChange('name', e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <input
            type="text"
            aria-label="Search by venue"
            placeholder="Venue..."
            value={filters.venue}
            onChange={(e) => handleFilterChange('venue', e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="other">Other</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              aria-label="Minimum price"
              placeholder="Min $"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <input
              type="number"
              min={0}
              aria-label="Maximum price"
              placeholder="Max $"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label htmlFor="filter-start-date" className="mb-1 block text-xs text-slate-500">
              From Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label htmlFor="filter-end-date" className="mb-1 block text-xs text-slate-500">
              To Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 sm:w-auto"
            >
              <Search className="h-4 w-4" />
              Apply Filters
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <CalendarX2 className="h-12 w-12 text-slate-300" />
          <h3 className="mt-3 text-lg font-semibold text-slate-800">No upcoming events found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filters or check back later for new listings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBookClick={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleBookConfirm}
        />
      )}
    </div>
  );
}
