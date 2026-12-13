import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, X } from 'lucide-react';
import { formatINR, formatISTDate } from '../utils/format';

export default function TicketPassModal({ booking, attendeeName, onClose }) {
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    if (!booking) return undefined;
    let active = true;

    const event = booking.event && typeof booking.event === 'object' ? booking.event : null;
    const qrPayload = JSON.stringify({
      bookingRef: booking.id,
      eventCode: event?.eventCode || 'EVENT',
      tickets: booking.tickets,
      status: booking.status
    });

    QRCode.toDataURL(qrPayload, {
      width: 168,
      margin: 1,
      color: { dark: '#1F242D', light: '#FFFFFF' }
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });

    return () => {
      active = false;
    };
  }, [booking]);

  useEffect(() => {
    if (!booking) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const event = booking.event && typeof booking.event === 'object' ? booking.event : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="E-Ticket Pass"
    >
      <div className="ticket-pass-sheet w-full max-w-lg overflow-hidden rounded-xl border border-[#E5E1E8] bg-white shadow-2xl print:border-2 print:shadow-none">
        {/* Pass Header */}
        <div className="flex items-center justify-between border-b border-[#E5E1E8] bg-[#714B67] px-6 py-4 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">
              EventPulse India | Verified Entry Pass
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold">{event ? event.name : 'Event Pass'}</h2>
          </div>
          <button
            type="button"
            aria-label="Close pass"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-white/90 hover:bg-white/15 print:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pass Body */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-3">
          <div className="space-y-3 sm:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              {event?.eventCode && (
                <span className="rounded-md bg-[#F8F7F9] px-2.5 py-1 font-mono text-xs font-bold text-[#374151]">
                  {event.eventCode}
                </span>
              )}
              <span className="rounded-md border border-[#BEE2E4] bg-[#E6F4F4] px-2.5 py-1 text-xs font-bold capitalize text-[#016368]">
                {booking.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#6B7280]">Attendee</p>
                <p className="font-bold text-[#1F242D]">{attendeeName || 'Verified Guest'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#6B7280]">Admits</p>
                <p className="font-bold text-[#1F242D]">
                  {booking.tickets} Ticket{booking.tickets > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {event && (
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-xs font-semibold text-[#6B7280]">Venue</p>
                  <p className="font-semibold text-[#1F242D]">
                    {event.venue}
                    {event.city ? `, ${event.city}` : ''}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#6B7280]">Schedule (IST)</p>
                  <p className="font-semibold text-[#1F242D]">{formatISTDate(event.dateTime)}</p>
                </div>
              </div>
            )}

            <div className="border-t border-dashed border-[#D7D0DC] pt-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#4B5563]">Amount Paid</span>
                <span className="text-lg font-extrabold tabular-nums text-[#714B67]">
                  {formatINR(booking.totalPrice)}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#6B7280]">Ref: {booking.id}</p>
            </div>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E1E8] bg-[#F8F7F9] p-4">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt="Ticket QR code"
                aria-label="Ticket QR code"
                className="h-36 w-36 rounded-lg bg-white p-1.5"
              />
            ) : (
              <div
                aria-label="Ticket QR code"
                className="flex h-36 w-36 items-center justify-center rounded-lg bg-white text-xs font-semibold text-[#6B7280]"
              >
                Generating QR...
              </div>
            )}
            <p className="mt-2 text-center text-[11px] font-semibold text-[#4B5563]">
              Scan at Venue Gate
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E1E8] bg-[#F8F7F9] px-6 py-3.5 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-[#D7D0DC] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F3F0F4]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#017E84] px-5 py-2 text-sm font-bold text-white hover:bg-[#016368]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save Pass
          </button>
        </div>
      </div>
    </div>
  );
}
