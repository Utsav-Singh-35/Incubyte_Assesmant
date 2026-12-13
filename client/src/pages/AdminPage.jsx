import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PlusCircle, Pencil, Trash2, Armchair, X, ExternalLink } from 'lucide-react';
import { bookingsApi, eventsApi } from '../api/client';
import { formatINR, formatISTDate } from '../utils/format';

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  city: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
  description: '',
  duration: '',
  language: '',
  ageLimit: '',
  highlights: '',
  organizerName: '',
  organizerOrg: '',
  organizerEmail: '',
  organizerPhone: '',
  organizerBio: ''
};

function toDateTimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatTarget, setSeatTarget] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState('25');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadAllEvents = useCallback(async () => {
    setLoading(true);
    try {
      const [eventsRes, analyticsRes] = await Promise.all([
        eventsApi.search({ includePast: 'true' }),
        bookingsApi.analytics().catch(() => null)
      ]);
      setEvents(eventsRes.events || []);
      if (analyticsRes) setAnalytics(analyticsRes);
    } catch (err) {
      setError(err.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllEvents();
  }, [loadAllEvents]);

  useEffect(() => {
    if (!seatTarget) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setSeatTarget(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [seatTarget]);

  function startEdit(event) {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      city: event.city || '',
      category: event.category,
      dateTime: toDateTimeLocalValue(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
      description: event.description || '',
      duration: event.duration || '',
      language: event.language || '',
      ageLimit: event.ageLimit || '',
      highlights: Array.isArray(event.highlights) ? event.highlights.join(', ') : '',
      organizerName: event.organizer?.name || '',
      organizerOrg: event.organizer?.organization || '',
      organizerEmail: event.organizer?.email || '',
      organizerPhone: event.organizer?.phone || '',
      organizerBio: event.organizer?.bio || ''
    });
    setError('');
    setFeedback('');
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSubmitting(true);

    const payload = {
      eventCode: form.eventCode,
      name: form.name,
      venue: form.venue,
      city: form.city,
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
      description: form.description,
      duration: form.duration,
      language: form.language,
      ageLimit: form.ageLimit,
      highlights: form.highlights
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      organizer: {
        name: form.organizerName,
        organization: form.organizerOrg,
        email: form.organizerEmail,
        phone: form.organizerPhone,
        bio: form.organizerBio
      }
    };

    try {
      if (editingId) {
        await eventsApi.update(editingId, payload);
        setFeedback('Event updated successfully.');
      } else {
        await eventsApi.create(payload);
        setFeedback('Event created successfully.');
      }
      resetForm();
      await loadAllEvents();
    } catch (err) {
      setError(err.message || 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(eventId, eventName) {
    setError('');
    setFeedback('');
    try {
      await eventsApi.remove(eventId);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      setFeedback(`Deleted "${eventName}".`);
    } catch (err) {
      setError(err.message || 'Failed to delete event');
    }
  }

  async function handleAddSeatsSubmit(e) {
    e.preventDefault();
    if (!seatTarget) return;
    setError('');
    setFeedback('');
    try {
      const res = await eventsApi.addSeats(seatTarget.id, Number(seatsToAdd));
      setEvents((prev) => prev.map((ev) => (ev.id === seatTarget.id ? res.event : ev)));
      setFeedback(`Added ${seatsToAdd} seats to "${seatTarget.name}".`);
      setSeatTarget(null);
      setSeatsToAdd('25');
    } catch (err) {
      setError(err.message || 'Failed to add seats');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center gap-3 border-b border-[#E5E1E8] pb-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EEF3] text-[#714B67]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#1F242D]">Admin Event Console</h1>
          <p className="text-sm text-[#4B5563]">
            Publish Indian events, update organizer details, and manage seat inventory
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {feedback && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {analytics?.summary && (
        <section
          aria-label="Booking analytics summary"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="rounded-xl border border-[#E5E1E8] bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Confirmed Bookings
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#1F242D]">
              {analytics.summary.confirmedBookings}
            </p>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              {analytics.summary.cancelledBookings} cancelled
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E1E8] bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Tickets Sold
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#017E84]">
              {analytics.summary.totalTicketsSold.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-xs text-[#6B7280]">Across active reservations</p>
          </div>
          <div className="rounded-xl border border-[#E5E1E8] bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Total Revenue
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#714B67]">
              {formatINR(analytics.summary.totalRevenue)}
            </p>
            <p className="mt-0.5 text-xs text-[#6B7280]">Confirmed ticket gross</p>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Create / Edit Event Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-xl border border-[#E5E1E8] bg-white p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#1F242D]">
              <PlusCircle className="h-5 w-5 text-[#714B67]" aria-hidden="true" />
              {editingId ? 'Edit Event' : 'Create Event'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] px-2 text-xs font-bold text-[#6B7280] hover:text-[#1F242D]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="evt-code" className="block text-xs font-semibold text-[#4B5563]">
                  Event Code
                </label>
                <input
                  id="evt-code"
                  type="text"
                  required
                  value={form.eventCode}
                  onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                  placeholder="MUM-CONC-15"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label htmlFor="evt-city" className="block text-xs font-semibold text-[#4B5563]">
                  City
                </label>
                <input
                  id="evt-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Mumbai"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="evt-name" className="block text-xs font-semibold text-[#4B5563]">
                Event Name
              </label>
              <input
                id="evt-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sangeet Evening Live"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="evt-venue" className="block text-xs font-semibold text-[#4B5563]">
                Venue
              </label>
              <input
                id="evt-venue"
                type="text"
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="NCPA Tata Theatre"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="evt-category" className="block text-xs font-semibold text-[#4B5563]">
                  Category
                </label>
                <select
                  id="evt-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] bg-white px-3 py-2 text-sm"
                >
                  <option value="concert">Concert</option>
                  <option value="conference">Conference</option>
                  <option value="sports">Sports</option>
                  <option value="theatre">Theatre</option>
                  <option value="other">Community</option>
                </select>
              </div>
              <div>
                <label htmlFor="evt-datetime" className="block text-xs font-semibold text-[#4B5563]">
                  Date &amp; Time
                </label>
                <input
                  id="evt-datetime"
                  type="datetime-local"
                  required
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="evt-price" className="block text-xs font-semibold text-[#4B5563]">
                  Ticket Price (₹)
                </label>
                <input
                  id="evt-price"
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={form.ticketPrice}
                  onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="evt-seats" className="block text-xs font-semibold text-[#4B5563]">
                  Seats Available
                </label>
                <input
                  id="evt-seats"
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={form.seatsAvailable}
                  onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="evt-desc" className="block text-xs font-semibold text-[#4B5563]">
                Event Description
              </label>
              <textarea
                id="evt-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Full overview, seating notes, artist or speaker lineup..."
                className="mt-1 w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                aria-label="Duration"
                placeholder="Duration (e.g. 2 hrs)"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Language"
                placeholder="Language (e.g. Hindi)"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Age Limit"
                placeholder="Age (e.g. All Ages)"
                value={form.ageLimit}
                onChange={(e) => setForm({ ...form, ageLimit: e.target.value })}
                className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="evt-highlights" className="block text-xs font-semibold text-[#4B5563]">
                Highlights (comma-separated)
              </label>
              <input
                id="evt-highlights"
                type="text"
                value={form.highlights}
                onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                placeholder="Live ensemble, Covered seating, Food stalls"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
              />
            </div>

            <div className="border-t border-[#E5E1E8] pt-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#017E84]">
                Organizer Details
              </p>
              <div className="space-y-2.5">
                <input
                  type="text"
                  aria-label="Organizer Name"
                  placeholder="Organizer Name (e.g. Rohan Kulkarni)"
                  value={form.organizerName}
                  onChange={(e) => setForm({ ...form, organizerName: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  aria-label="Organizer Organization"
                  placeholder="Organization (e.g. Swaralaya Live)"
                  value={form.organizerOrg}
                  onChange={(e) => setForm({ ...form, organizerOrg: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="email"
                    aria-label="Organizer Email"
                    placeholder="contact@org.in"
                    value={form.organizerEmail}
                    onChange={(e) => setForm({ ...form, organizerEmail: e.target.value })}
                    className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    aria-label="Organizer Phone"
                    placeholder="+91 98200 11223"
                    value={form.organizerPhone}
                    onChange={(e) => setForm({ ...form, organizerPhone: e.target.value })}
                    className="min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-[#714B67] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#5D3B54] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Event' : 'Publish Event'}
            </button>
          </div>
        </form>

        {/* Events Management List */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-[#E5E1E8] bg-white">
            <div className="border-b border-[#E5E1E8] px-5 py-4">
              <h2 className="text-lg font-bold text-[#1F242D]">
                Managed Events ({events.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-6 text-sm text-[#4B5563]">Loading events...</div>
            ) : events.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#4B5563]">
                No events found. Create your first Indian event using the form.
              </div>
            ) : (
              <div className="divide-y divide-[#E5E1E8]">
                {events.map((event) => {
                  const eventStats = analytics?.byEvent?.find((row) => row.eventId === event.id);
                  return (
                    <div
                      key={event.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#F8F7F9] px-2 py-0.5 font-mono text-xs font-semibold text-[#374151]">
                            {event.eventCode}
                          </span>
                          <span className="text-xs font-bold uppercase text-[#714B67]">
                            {event.category}
                          </span>
                          {event.city && (
                            <span className="text-xs font-semibold text-[#017E84]">
                              {event.city}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-bold text-[#1F242D]">{event.name}</h3>
                        <p className="text-xs text-[#4B5563]">
                          {event.venue} | {formatISTDate(event.dateTime)}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#1F242D]">
                          {formatINR(event.ticketPrice)} |{' '}
                          <span className="text-[#016368]">{event.seatsAvailable} seats</span>
                          {eventStats && (
                            <span className="ml-2 rounded bg-[#F5EEF3] px-1.5 py-0.5 text-[#714B67]">
                              {eventStats.ticketsSold} sold ({formatINR(eventStats.revenue)})
                            </span>
                          )}
                        </p>
                      </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/events/${event.id}`}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#D7D0DC] px-3 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#F8F7F9]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSeatTarget(event)}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#BEE2E4] bg-[#E6F4F4] px-3 py-1.5 text-xs font-bold text-[#016368] hover:bg-[#D5ECEC]"
                      >
                        <Armchair className="h-3.5 w-3.5" aria-hidden="true" />
                        Add Seats
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(event)}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#D7D0DC] px-3 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#F8F7F9]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(event.id, event.name)}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Seats Modal */}
      {seatTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-seats-title"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E5E1E8] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 id="add-seats-title" className="text-lg font-bold text-[#1F242D]">
                Add Seats
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSeatTarget(null)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F8F7F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-[#4B5563]">
              {seatTarget.name} ({seatTarget.seatsAvailable} currently available)
            </p>
            <form onSubmit={handleAddSeatsSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="add-seats-input" className="block text-sm font-semibold text-[#374151]">
                  Seats to Add
                </label>
                <input
                  id="add-seats-input"
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSeatTarget(null)}
                  className="min-h-[44px] rounded-lg border border-[#D7D0DC] px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F8F7F9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-lg bg-[#017E84] px-4 py-2 text-sm font-bold text-white hover:bg-[#016368]"
                >
                  Add Seats
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
