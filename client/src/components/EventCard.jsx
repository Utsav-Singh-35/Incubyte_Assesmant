import { Calendar, MapPin, Tag, Users } from 'lucide-react';

const CATEGORY_STYLES = {
  concert: 'bg-purple-50 text-purple-700 border-purple-200',
  conference: 'bg-sky-50 text-sky-700 border-sky-200',
  sports: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  theatre: 'bg-amber-50 text-amber-700 border-amber-200',
  other: 'bg-slate-100 text-slate-700 border-slate-200'
};

export function formatEventDate(dateString) {
  return new Date(dateString).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export default function EventCard({ event, onBookClick }) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isPast || isSoldOut;

  const badgeStyle = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.other;

  let buttonLabel = 'Book';
  if (isPast) buttonLabel = 'Event Started';
  else if (isSoldOut) buttonLabel = 'Sold Out';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
          >
            <Tag className="h-3 w-3" />
            {event.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 line-clamp-2">{event.name}</h3>

        <div className="mt-3 space-y-2 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{formatEventDate(event.dateTime)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            {isSoldOut ? (
              <span className="font-semibold text-rose-600">0 seats remaining</span>
            ) : event.seatsAvailable <= 10 ? (
              <span className="font-semibold text-amber-600">
                Only {event.seatsAvailable} seats left
              </span>
            ) : (
              <span className="font-medium text-emerald-700">
                {event.seatsAvailable} seats available
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">Ticket Price</p>
          <p className="text-xl font-extrabold text-slate-900">
            ${Number(event.ticketPrice).toFixed(2)}
          </p>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBookClick(event)}
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            isDisabled
              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
              : 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:scale-[0.99]'
          }`}
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
