import { useState } from 'react';
import { X, Minus, Plus, Ticket } from 'lucide-react';
import { formatEventDate } from './EventCard';

export default function BookModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!event) return null;

  const maxSeats = event.seatsAvailable;
  const totalPrice = (Number(event.ticketPrice) * Number(tickets || 0)).toFixed(2);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const count = Number(tickets);

    if (!Number.isInteger(count) || count < 1 || count > maxSeats) {
      setError(`Please select between 1 and ${maxSeats} tickets.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event.id, count);
      onClose();
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">
              {event.eventCode}
            </span>
            <h2 id="book-modal-title" className="mt-1 text-xl font-bold text-slate-900">
              {event.name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {event.venue} &middot; {formatEventDate(event.dateTime)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="ticket-count" className="block text-sm font-medium text-slate-700">
              Number of Tickets ({maxSeats} available)
            </label>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => setTickets((prev) => Math.max(1, Number(prev) - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={maxSeats}
                step={1}
                value={tickets}
                onChange={(e) => setTickets(e.target.value)}
                className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-center text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() => setTickets((prev) => Math.min(maxSeats, Number(prev) + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-200">
            <span className="text-sm font-medium text-slate-600">Total Amount</span>
            <span className="text-2xl font-extrabold text-indigo-700">${totalPrice}</span>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              <Ticket className="h-4 w-4" />
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
