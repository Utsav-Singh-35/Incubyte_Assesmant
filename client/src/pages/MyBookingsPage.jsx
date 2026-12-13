import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookmarkCheck,
  Building2,
  Calendar,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  QrCode,
  Receipt,
  Ticket,
  XCircle
} from 'lucide-react';
import { bookingsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import TicketPassModal from '../components/TicketPassModal';
import { formatINR, formatISTDate } from '../utils/format';

export default function MyBookingsPage() {
  const { id: routeBookingId } = useParams();
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [selectedId, setSelectedId] = useState(routeBookingId || null);
  const [passBooking, setPassBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingsApi.myBookings();
      const list = data.bookings || [];
      setBookings(list);
      if (list.length > 0) {
        setSelectedId((prev) =>
          prev && list.some((item) => item.id === prev) ? prev : list[0].id
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(bookingId) {
    setError('');
    setCancellingId(bookingId);
    try {
      const result = await bookingsApi.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: result.booking.status, cancelledAt: result.booking.cancelledAt }
            : b
        )
      );
    } catch (err) {
      setError(err.message || 'Could not cancel booking');
    } finally {
      setCancellingId(null);
    }
  }

  const selectedBooking = bookings.find((b) => b.id === selectedId) || bookings[0] || null;
  const selectedEvent =
    selectedBooking?.event && typeof selectedBooking.event === 'object'
      ? selectedBooking.event
      : null;
  const canCancelSelected =
    selectedBooking &&
    selectedBooking.status === 'confirmed' &&
    selectedEvent &&
    new Date(selectedEvent.dateTime) > new Date();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E1E8] pb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EEF3] text-[#714B67]">
            <BookmarkCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F242D]">My Bookings</h1>
            <p className="text-sm text-[#4B5563]">
              Select any booking to inspect ticket breakdown, venue, and organizer details
            </p>
          </div>
        </div>
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D7D0DC] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F8F7F9]"
        >
          Browse Events
        </Link>
      </div>

      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadBookings}
            className="min-h-[44px] rounded-lg border border-rose-200 bg-white px-3 text-xs font-bold text-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-xl border border-[#E5E1E8] bg-white" />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-xl border border-[#E5E1E8] bg-white lg:col-span-3" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBBEC8] bg-white px-4 py-16 text-center">
          <Ticket className="mx-auto h-12 w-12 text-[#9CA3AF]" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-[#1F242D]">No bookings yet</h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Explore upcoming Indian events and reserve your first tickets.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-[#714B67] px-5 py-2 text-sm font-bold text-white hover:bg-[#5D3B54]"
          >
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Selectable Booking List */}
          <div className="space-y-3 lg:col-span-2" role="list" aria-label="Your bookings">
            {bookings.map((booking) => {
              const evt =
                booking.event && typeof booking.event === 'object' ? booking.event : null;
              const isSelected = selectedBooking?.id === booking.id;

              return (
                <button
                  key={booking.id}
                  type="button"
                  onClick={() => setSelectedId(booking.id)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-[#714B67] bg-[#FBF9FC] ring-1 ring-[#714B67]'
                      : 'border-[#E5E1E8] bg-white hover:border-[#CBBEC8]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-xs font-bold capitalize ${
                        booking.status === 'confirmed'
                          ? 'border-[#BEE2E4] bg-[#E6F4F4] text-[#016368]'
                          : 'border-[#E5E1E8] bg-[#F3F4F6] text-[#4B5563]'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#6B7280]">
                      {evt?.eventCode || 'EVENT'}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-[#1F242D]">
                    {evt ? evt.name : 'Event Unavailable'}
                  </h3>

                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-[#4B5563]">
                      {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                      {evt?.city ? ` (${evt.city})` : ''}
                    </span>
                    <span className="font-extrabold tabular-nums text-[#1F242D]">
                      {formatINR(booking.totalPrice)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Booking Detail Panel */}
          {selectedBooking && (
            <section
              aria-label="Selected booking details"
              className="h-fit rounded-xl border border-[#E5E1E8] bg-white p-6 lg:col-span-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E1E8] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#017E84]">
                    <Receipt className="h-4 w-4" aria-hidden="true" />
                    Booking Receipt
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold text-[#1F242D]">
                    {selectedEvent ? selectedEvent.name : 'Event Unavailable'}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#6B7280]">
                    Ref ID: {selectedBooking.id}
                  </p>
                </div>

                <span
                  className={`rounded-md border px-3 py-1 text-xs font-bold capitalize ${
                    selectedBooking.status === 'confirmed'
                      ? 'border-[#BEE2E4] bg-[#E6F4F4] text-[#016368]'
                      : 'border-[#E5E1E8] bg-[#F3F4F6] text-[#4B5563]'
                  }`}
                >
                  {selectedBooking.status}
                </span>
              </div>

              {/* Ticket & Price Summary */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-3.5">
                  <p className="text-xs font-semibold text-[#6B7280]">Tickets Reserved</p>
                  <p className="mt-1 text-xl font-extrabold tabular-nums text-[#1F242D]">
                    {selectedBooking.tickets}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-3.5">
                  <p className="text-xs font-semibold text-[#6B7280]">Total Paid</p>
                  <p className="mt-1 text-xl font-extrabold tabular-nums text-[#714B67]">
                    {formatINR(selectedBooking.totalPrice)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-3.5">
                  <p className="text-xs font-semibold text-[#6B7280]">Booked On</p>
                  <p className="mt-1 text-sm font-bold text-[#1F242D]">
                    {formatISTDate(selectedBooking.bookedAt)}
                  </p>
                </div>
              </div>

              {/* Event Venue & Organizer Details */}
              {selectedEvent && (
                <div className="mt-5 space-y-4 rounded-xl border border-[#E5E1E8] p-4">
                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-[#6B7280]">Venue &amp; City</p>
                        <p className="font-semibold text-[#1F242D]">
                          {selectedEvent.venue}
                          {selectedEvent.city ? `, ${selectedEvent.city}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-[#6B7280]">Event Schedule</p>
                        <p className="font-semibold text-[#1F242D]">
                          {formatISTDate(selectedEvent.dateTime)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedEvent.organizer && (selectedEvent.organizer.name || selectedEvent.organizer.organization) && (
                    <div className="border-t border-[#E5E1E8] pt-3">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                        <Building2 className="h-3.5 w-3.5 text-[#017E84]" aria-hidden="true" />
                        Organizer Contact
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div>
                          <p className="font-bold text-[#1F242D]">{selectedEvent.organizer.name}</p>
                          <p className="text-xs font-semibold text-[#017E84]">
                            {selectedEvent.organizer.organization}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-[#374151]">
                          {selectedEvent.organizer.email && (
                            <a
                              href={`mailto:${selectedEvent.organizer.email}`}
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                              {selectedEvent.organizer.email}
                            </a>
                          )}
                          {selectedEvent.organizer.phone && (
                            <a
                              href={`tel:${selectedEvent.organizer.phone}`}
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              {selectedEvent.organizer.phone}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedBooking.status === 'cancelled' && selectedBooking.cancelledAt && (
                <p className="mt-4 rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] px-3.5 py-2.5 text-sm text-[#4B5563]">
                  Cancelled on {formatISTDate(selectedBooking.cancelledAt)}. Seats were returned to
                  the event pool.
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E1E8] pt-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  {selectedEvent && (
                    <Link
                      to={`/events/${selectedEvent.id}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D7D0DC] px-4 py-2 text-sm font-bold text-[#374151] hover:bg-[#F8F7F9]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      View Event Page
                    </Link>
                  )}

                  {selectedBooking.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => setPassBooking(selectedBooking)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#017E84] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#016368]"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      E-Ticket Pass
                    </button>
                  )}
                </div>

                {canCancelSelected && (
                  <button
                    type="button"
                    disabled={cancellingId === selectedBooking.id}
                    onClick={() => handleCancel(selectedBooking.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-5 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    {cancellingId === selectedBooking.id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {passBooking && (
        <TicketPassModal
          booking={passBooking}
          attendeeName={user?.name}
          onClose={() => setPassBooking(null)}
        />
      )}
    </div>
  );
}
