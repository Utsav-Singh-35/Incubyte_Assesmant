import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import { formatINR, formatISTDate } from '../utils/format';

const CATEGORY_LABELS = {
  concert: { label: 'Concert', classes: 'bg-[#F5EEF3] text-[#714B67] border-[#DFD2DC]' },
  conference: { label: 'Conference', classes: 'bg-[#E6F4F4] text-[#016368] border-[#BEE2E4]' },
  sports: { label: 'Sports', classes: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]' },
  theatre: { label: 'Theatre', classes: 'bg-[#FEF7E0] text-[#92400E] border-[#F6DF93]' },
  other: { label: 'Community', classes: 'bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]' }
};

export default function EventCard({ event }) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const catStyle = CATEGORY_LABELS[event.category] || CATEGORY_LABELS.other;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#E5E1E8] bg-white p-5 transition hover:border-[#CBBEC8] hover:shadow-sm">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-bold ${catStyle.classes}`}
          >
            {catStyle.label}
          </span>

          <div className="flex items-center gap-1.5">
            {isPast && (
              <span className="rounded-md bg-[#F3F4F6] px-2 py-1 text-xs font-bold text-[#4B5563]">
                Event Started
              </span>
            )}
            {!isPast && isSoldOut && (
              <span className="rounded-md bg-[#FFF1F2] px-2 py-1 text-xs font-bold text-[#BE123C]">
                Sold Out
              </span>
            )}
            <span className="rounded-md bg-[#F8F7F9] px-2 py-1 font-mono text-xs font-semibold text-[#4B5563]">
              {event.eventCode}
            </span>
          </div>
        </div>

        <h3 className="text-lg font-bold leading-snug text-[#1F242D] line-clamp-2">
          {event.name}
        </h3>

        <div className="mt-3 space-y-2 text-sm text-[#4B5563]">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
            <span className="line-clamp-1">
              {event.venue}
              {event.city ? `, ${event.city}` : ''}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-[#714B67]" aria-hidden="true" />
            <span>{formatISTDate(event.dateTime)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-[#017E84]" aria-hidden="true" />
            {isSoldOut ? (
              <span className="font-semibold text-[#BE123C]">0 seats remaining</span>
            ) : event.seatsAvailable <= 10 ? (
              <span className="font-semibold text-[#B45309]">
                Only {event.seatsAvailable} seats left
              </span>
            ) : (
              <span className="font-semibold text-[#016368]">
                {event.seatsAvailable} seats available
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E5E1E8] pt-4">
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Ticket Price</p>
          <p className="text-xl font-extrabold tabular-nums text-[#1F242D]">
            {formatINR(event.ticketPrice)}
          </p>
        </div>

        <Link
          to={`/events/${event.id}`}
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#714B67] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5D3B54]"
        >
          View More
        </Link>
      </div>
    </article>
  );
}
