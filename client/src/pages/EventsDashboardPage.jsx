import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, RotateCcw, CalendarX2 } from 'lucide-react';
import { eventsApi } from '../api/client';
import EventCard from '../components/EventCard';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  city: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: ''
};

const INDIAN_CITIES = [
  '',
  'Mumbai',
  'Bengaluru',
  'New Delhi',
  'Hyderabad',
  'Chennai',
  'Ahmedabad',
  'Jaipur',
  'Pune'
];

export default function EventsDashboardPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  function handleCitySelect(cityValue) {
    const nextFilters = { ...filters, city: cityValue };
    setFilters(nextFilters);
    loadEvents(nextFilters);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadEvents(filters);
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    loadEvents(INITIAL_FILTERS);
  }

  const totalSeats = events.reduce((sum, evt) => sum + (evt.seatsAvailable || 0), 0);

  return (
    <div>
      {/* Odoo-inspired Editorial Top Band */}
      <section className="border-b border-[#E5E1E8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#017E84]">
              Curated Across India
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#1F242D] sm:text-4xl">
              Live events in your city,{' '}
              <span className="underline decoration-[#F3CC4F] decoration-4 underline-offset-4">
                booked cleanly
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#4B5563]">
              Browse concerts, tech conferences, cricket clashes, and theatre shows across Indian
              venues. Open any event to inspect organizer details, attendee notes, and seat counts.
            </p>
          </div>

          {!loading && !error && (
            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border border-[#E5E1E8] bg-[#F8F7F9] px-4 py-3">
                <p className="text-xs font-semibold text-[#6B7280]">Listed Upcoming</p>
                <p className="text-2xl font-extrabold tabular-nums text-[#714B67]">
                  {events.length}
                </p>
              </div>
              <div className="rounded-xl border border-[#E5E1E8] bg-[#F8F7F9] px-4 py-3">
                <p className="text-xs font-semibold text-[#6B7280]">Seats Available</p>
                <p className="text-2xl font-extrabold tabular-nums text-[#017E84]">
                  {totalSeats.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* City Quick Filter Strip */}
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter by city">
          {INDIAN_CITIES.map((cityName) => {
            const active = filters.city === cityName;
            return (
              <button
                key={cityName || 'all'}
                type="button"
                onClick={() => handleCitySelect(cityName)}
                className={`min-h-[44px] shrink-0 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#714B67] bg-[#714B67] text-white'
                    : 'border-[#E5E1E8] bg-white text-[#374151] hover:border-[#714B67]'
                }`}
              >
                {cityName || 'All Cities'}
              </button>
            );
          })}
        </div>

        {/* Search & Filter Form */}
        <form
          onSubmit={handleSearchSubmit}
          className="mb-8 rounded-xl border border-[#E5E1E8] bg-white p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#1F242D]">
              <SlidersHorizontal className="h-4 w-4 text-[#714B67]" aria-hidden="true" />
              Search &amp; Filter Events
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-bold text-[#6B7280] hover:text-[#714B67]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilters((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D7D0DC] px-3 text-xs font-bold text-[#374151] md:hidden"
              >
                {showMobileFilters ? 'Hide Filters' : 'More Filters'}
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              aria-label="Search by event name"
              placeholder="Event name (e.g. Sangeet, Summit)..."
              value={filters.name}
              onChange={(e) => handleFilterChange('name', e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#D7D0DC] px-3.5 py-2 text-sm text-[#1F242D]"
            />
            <input
              type="text"
              aria-label="Search by venue"
              placeholder="Venue (e.g. BKC, Prithvi)..."
              value={filters.venue}
              onChange={(e) => handleFilterChange('venue', e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#D7D0DC] px-3.5 py-2 text-sm text-[#1F242D]"
            />
            <select
              aria-label="Filter by category"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#D7D0DC] bg-white px-3.5 py-2 text-sm text-[#1F242D]"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
              <option value="other">Community</option>
            </select>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#017E84] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#016368]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search Events
            </button>
          </div>

          <div
            className={`mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 ${
              showMobileFilters ? 'grid' : 'hidden md:grid'
            }`}
          >
            <div>
              <label htmlFor="min-price" className="mb-1 block text-xs font-semibold text-[#6B7280]">
                Min Price (₹)
              </label>
              <input
                id="min-price"
                type="number"
                min={0}
                placeholder="0"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="max-price" className="mb-1 block text-xs font-semibold text-[#6B7280]">
                Max Price (₹)
              </label>
              <input
                id="max-price"
                type="number"
                min={0}
                placeholder="10000"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="filter-start-date" className="mb-1 block text-xs font-semibold text-[#6B7280]">
                From Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="filter-end-date" className="mb-1 block text-xs font-semibold text-[#6B7280]">
                To Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>
          </div>
        </form>

        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadEvents(filters)}
              className="min-h-[44px] rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-rose-800 border border-rose-200"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-xl border border-[#E5E1E8] bg-white p-5"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBBEC8] bg-white px-4 py-16 text-center">
            <CalendarX2 className="h-12 w-12 text-[#9CA3AF]" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-[#1F242D]">No matching upcoming events</h3>
            <p className="mt-1 max-w-md text-sm text-[#4B5563]">
              No events match your current city, date, or price criteria. Clear filters to view all
              scheduled Indian events.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 min-h-[44px] rounded-lg bg-[#714B67] px-5 py-2 text-sm font-bold text-white hover:bg-[#5D3B54]"
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
