import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Star,
  Ticket,
  Train,
  Trash2,
  User
} from 'lucide-react';
import { eventsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatISTDate } from '../utils/format';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [tickets, setTickets] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState('5');
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventsApi.getById(id);
      setEvent(data.event);
      setComments(data.comments || []);
    } catch (err) {
      setError(err.message || 'Could not load event details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  async function handleBook(e) {
    e.preventDefault();
    if (!event) return;

    setBookingError('');
    setBookingSuccess('');
    const count = Number(tickets);

    if (!Number.isInteger(count) || count < 1 || count > event.seatsAvailable) {
      setBookingError(`Select between 1 and ${event.seatsAvailable} tickets.`);
      return;
    }

    setBookingBusy(true);
    try {
      const res = await eventsApi.book(event.id, count);
      setEvent(res.event);
      setTickets(1);
      setBookingSuccess(
        `Confirmed ${count} ticket${count > 1 ? 's' : ''} (${formatINR(res.booking.totalPrice)}). View in My Bookings.`
      );
    } catch (err) {
      setBookingError(err.message || 'Booking failed');
    } finally {
      setBookingBusy(false);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    setCommentError('');
    const trimmed = commentText.trim();
    if (trimmed.length < 2) {
      setCommentError('Please enter at least 2 characters.');
      return;
    }

    setCommentBusy(true);
    try {
      const res = await eventsApi.addComment(id, {
        text: trimmed,
        rating: commentRating ? Number(commentRating) : null
      });
      setComments((prev) => [res.comment, ...prev]);
      setCommentText('');
      setCommentRating('5');
    } catch (err) {
      setCommentError(err.message || 'Could not post comment');
    } finally {
      setCommentBusy(false);
    }
  }

  async function handleDeleteComment(commentId) {
    setCommentError('');
    try {
      await eventsApi.deleteComment(id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      setCommentError(err.message || 'Could not delete comment');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-[#E5E1E8]" />
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-xl border border-[#E5E1E8] bg-white lg:col-span-2" />
          <div className="h-80 animate-pulse rounded-xl border border-[#E5E1E8] bg-white" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-base font-semibold text-rose-800">{error || 'Event not found'}</p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={loadDetails}
              className="min-h-[44px] rounded-lg bg-[#714B67] px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D7D0DC] bg-white px-4 py-2 text-sm font-semibold text-[#374151]"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isBookDisabled = isPast || isSoldOut || bookingBusy;
  const organizer = event.organizer || {};
  const totalAmount = Number(event.ticketPrice) * Number(tickets || 0);

  let bookLabel = 'Book';
  if (bookingBusy) bookLabel = 'Booking...';
  else if (isPast) bookLabel = 'Event Started';
  else if (isSoldOut) bookLabel = 'Sold Out';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#714B67] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Upcoming Events
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Event Info, Organizer & Comments */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-[#E5E1E8] bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#F5EEF3] px-2.5 py-1 text-xs font-bold capitalize text-[#714B67]">
                {event.category}
              </span>
              <span className="rounded-md bg-[#F8F7F9] px-2.5 py-1 font-mono text-xs font-semibold text-[#4B5563]">
                {event.eventCode}
              </span>
              {event.city && (
                <span className="rounded-md bg-[#E6F4F4] px-2.5 py-1 text-xs font-bold text-[#016368]">
                  {event.city}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1F242D] sm:text-3xl">
              {event.name}
            </h1>

            <div className="mt-4 grid grid-cols-1 gap-3 border-y border-[#E5E1E8] py-4 text-sm text-[#374151] sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    Venue
                  </p>
                  <p className="font-semibold text-[#1F242D]">
                    {event.venue}
                    {event.city ? `, ${event.city}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    Date &amp; Time (IST)
                  </p>
                  <p className="font-semibold text-[#1F242D]">{formatISTDate(event.dateTime)}</p>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">
                About This Event
              </h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-[#374151]">
                {event.description ||
                  'Join attendees at this curated live event. Carry a valid booking confirmation at the venue entrance.'}
              </p>
            </div>

            {(event.duration || event.language || event.ageLimit) && (
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-4 sm:grid-cols-3">
                {event.duration && (
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Duration</p>
                      <p className="text-sm font-bold text-[#1F242D]">{event.duration}</p>
                    </div>
                  </div>
                )}
                {event.language && (
                  <div className="flex items-start gap-2">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#017E84]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Language</p>
                      <p className="text-sm font-bold text-[#1F242D]">{event.language}</p>
                    </div>
                  </div>
                )}
                {event.ageLimit && (
                  <div className="flex items-start gap-2">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Age Limit</p>
                      <p className="text-sm font-bold text-[#1F242D]">{event.ageLimit}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {Array.isArray(event.highlights) && event.highlights.length > 0 && (
              <div className="mt-5 border-t border-[#E5E1E8] pt-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">
                  Event Highlights
                </h2>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {event.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-[#1F242D]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#017E84]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(event.schedule) && event.schedule.length > 0 && (
              <div className="mt-5 border-t border-[#E5E1E8] pt-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">
                  Schedule (IST)
                </h2>
                <ol className="mt-3 space-y-2.5">
                  {event.schedule.map((slot, idx) => (
                    <li
                      key={idx}
                      className="flex flex-col gap-1 rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] px-3.5 py-2.5 text-sm sm:flex-row sm:items-center sm:gap-4"
                    >
                      <span className="shrink-0 font-mono text-xs font-bold text-[#714B67]">
                        {slot.time}
                      </span>
                      <span className="font-medium text-[#1F242D]">{slot.activity}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {event.venueGuide &&
              (event.venueGuide.nearestTransit ||
                event.venueGuide.gatePolicy ||
                event.venueGuide.parking) && (
                <div className="mt-5 border-t border-[#E5E1E8] pt-5">
                  <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">
                    Venue &amp; Arrival Guide
                  </h2>
                  <div className="mt-3 space-y-2.5 text-sm text-[#374151]">
                    {event.venueGuide.nearestTransit && (
                      <p className="flex items-start gap-2">
                        <Train
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#017E84]"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="text-[#1F242D]">Nearest Transit: </strong>
                          {event.venueGuide.nearestTransit}
                        </span>
                      </p>
                    )}
                    {event.venueGuide.gatePolicy && (
                      <p>
                        <strong className="text-[#1F242D]">Entry &amp; ID Policy: </strong>
                        {event.venueGuide.gatePolicy}
                      </p>
                    )}
                    {event.venueGuide.parking && (
                      <p>
                        <strong className="text-[#1F242D]">Parking: </strong>
                        {event.venueGuide.parking}
                      </p>
                    )}
                  </div>
                </div>
              )}
          </section>

          {/* Organizer Details Card */}
          <section className="rounded-xl border border-[#E5E1E8] bg-white p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#017E84]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1F242D]">Organizer Details</h2>
                <p className="text-xs text-[#6B7280]">Hosted and verified for EventPulse India</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#6B7280]">Organizer</p>
                  <p className="font-bold text-[#1F242D]">
                    {organizer.name || 'EventPulse Organizer Desk'}
                  </p>
                  {organizer.organization && (
                    <p className="text-sm font-medium text-[#017E84]">{organizer.organization}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {organizer.email && (
                  <p className="flex items-center gap-2 text-[#374151]">
                    <Mail className="h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                    <a href={`mailto:${organizer.email}`} className="hover:underline">
                      {organizer.email}
                    </a>
                  </p>
                )}
                {organizer.phone && (
                  <p className="flex items-center gap-2 text-[#374151]">
                    <Phone className="h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
                    <a href={`tel:${organizer.phone}`} className="hover:underline">
                      {organizer.phone}
                    </a>
                  </p>
                )}
              </div>
            </div>

            {organizer.bio && (
              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{organizer.bio}</p>
            )}
          </section>

          {/* Comments Section */}
          <section className="rounded-xl border border-[#E5E1E8] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#1F242D]">
                <MessageSquare className="h-5 w-5 text-[#714B67]" aria-hidden="true" />
                Attendee Comments ({comments.length})
              </h2>
            </div>

            <form onSubmit={handleAddComment} className="mt-4 space-y-3 border-b border-[#E5E1E8] pb-5">
              <div>
                <label htmlFor="comment-input" className="block text-sm font-semibold text-[#374151]">
                  Add a comment
                </label>
                <textarea
                  id="comment-input"
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ask about seating, parking, metro access, or share your experience..."
                  className="mt-1.5 w-full rounded-lg border border-[#D7D0DC] bg-white px-3.5 py-2.5 text-sm text-[#1F242D] placeholder:text-[#6B7280]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="comment-rating" className="text-xs font-semibold text-[#4B5563]">
                    Rating:
                  </label>
                  <select
                    id="comment-rating"
                    value={commentRating}
                    onChange={(e) => setCommentRating(e.target.value)}
                    className="min-h-[44px] rounded-lg border border-[#D7D0DC] bg-white px-3 py-1.5 text-sm text-[#1F242D]"
                  >
                    <option value="5">5 / 5 Stars</option>
                    <option value="4">4 / 5 Stars</option>
                    <option value="3">3 / 5 Stars</option>
                    <option value="2">2 / 5 Stars</option>
                    <option value="1">1 / 5 Stars</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={commentBusy}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[#017E84] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#016368] disabled:opacity-60"
                >
                  {commentBusy ? 'Posting...' : 'Post Comment'}
                </button>
              </div>

              {commentError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {commentError}
                </p>
              )}
            </form>

            {comments.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6B7280]">
                No comments yet. Be the first attendee to ask a question or leave a note.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E1E8]">
                {comments.map((comment) => {
                  const canDelete =
                    user && (user.id === comment.user?.id || user.role === 'admin');
                  return (
                    <li key={comment.id} className="py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#1F242D]">
                              {comment.user?.name || 'Attendee'}
                            </span>
                            {comment.rating && (
                              <span className="inline-flex items-center gap-1 rounded bg-[#FEF7E0] px-2 py-0.5 text-xs font-bold text-[#92400E]">
                                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                                {comment.rating}/5
                              </span>
                            )}
                            <span className="text-xs text-[#6B7280]">
                              {formatISTDate(comment.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                            {comment.text}
                          </p>
                        </div>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment.id)}
                            aria-label="Delete comment"
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#6B7280] hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Sticky Booking Box */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <form
            onSubmit={handleBook}
            className="rounded-xl border border-[#E5E1E8] bg-white p-6 shadow-sm"
          >
            <div className="flex items-baseline justify-between border-b border-[#E5E1E8] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Price per ticket
                </p>
                <p className="text-3xl font-extrabold tabular-nums text-[#1F242D]">
                  {formatINR(event.ticketPrice)}
                </p>
              </div>
              <div className="text-right">
                {isSoldOut ? (
                  <span className="rounded-md bg-[#FFF1F2] px-2.5 py-1 text-xs font-bold text-[#BE123C]">
                    Sold Out
                  </span>
                ) : event.seatsAvailable <= 10 ? (
                  <span className="rounded-md bg-[#FEF7E0] px-2.5 py-1 text-xs font-bold text-[#92400E]">
                    Only {event.seatsAvailable} seats left
                  </span>
                ) : (
                  <span className="rounded-md bg-[#E6F4F4] px-2.5 py-1 text-xs font-bold text-[#016368]">
                    {event.seatsAvailable} seats available
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="detail-ticket-count" className="block text-sm font-semibold text-[#374151]">
                Select Tickets
              </label>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  disabled={isBookDisabled}
                  aria-label="Decrease tickets"
                  onClick={() => setTickets((prev) => Math.max(1, Number(prev) - 1))}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#D7D0DC] text-[#1F242D] hover:bg-[#F8F7F9] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="detail-ticket-count"
                  type="number"
                  min={1}
                  max={Math.max(1, event.seatsAvailable)}
                  step={1}
                  disabled={isBookDisabled}
                  value={tickets}
                  onChange={(e) => setTickets(e.target.value)}
                  className="min-h-[44px] w-24 rounded-lg border border-[#D7D0DC] px-3 py-2 text-center text-base font-bold text-[#1F242D]"
                />
                <button
                  type="button"
                  disabled={isBookDisabled}
                  aria-label="Increase tickets"
                  onClick={() =>
                    setTickets((prev) => Math.min(event.seatsAvailable, Number(prev) + 1))
                  }
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#D7D0DC] text-[#1F242D] hover:bg-[#F8F7F9] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-4">
              <span className="text-sm font-semibold text-[#4B5563]">Total Payable</span>
              <span className="text-2xl font-extrabold tabular-nums text-[#714B67]">
                {formatINR(totalAmount)}
              </span>
            </div>

            {bookingError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {bookingError}
              </div>
            )}

            {bookingSuccess && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <p>{bookingSuccess}</p>
                  <Link to="/bookings" className="mt-1 inline-block font-bold underline">
                    Go to My Bookings
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isBookDisabled}
              className={`mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-bold transition ${
                isBookDisabled
                  ? 'cursor-not-allowed bg-[#E5E1E8] text-[#6B7280]'
                  : 'bg-[#714B67] text-white hover:bg-[#5D3B54]'
              }`}
            >
              <Ticket className="h-5 w-5" aria-hidden="true" />
              {bookLabel}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
