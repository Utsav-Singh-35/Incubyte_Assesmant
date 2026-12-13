import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#714B67] text-white'
        : 'text-[#374151] hover:bg-[#F3F0F4] hover:text-[#1F242D]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E1E8] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-2.5 text-[#1F242D]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#714B67] text-base font-extrabold tracking-tight text-white">
            ep
          </span>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-[#714B67]">
              EventPulse
            </span>
            <span className="block text-[11px] font-semibold text-[#017E84]">
              India Live Ticketing
            </span>
          </div>
        </Link>

        {user && (
          <nav aria-label="Main navigation" className="hidden items-center gap-1.5 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
            {user.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin Console
              </NavLink>
            )}
          </nav>
        )}

        {user && (
          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-[#1F242D]">{user.name}</p>
              <p className="text-xs font-semibold capitalize text-[#017E84]">
                {user.role === 'admin' ? 'Organizer Admin' : 'Attendee'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D7D0DC] bg-white px-3.5 py-2 text-sm font-semibold text-[#374151] transition hover:bg-[#F8F7F9]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        )}

        {user && (
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#D7D0DC] text-[#1F242D] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        )}
      </div>

      {user && mobileOpen && (
        <div className="border-t border-[#E5E1E8] bg-white px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center justify-between border-b border-[#E5E1E8] pb-3">
            <div>
              <p className="text-sm font-bold text-[#1F242D]">{user.name}</p>
              <p className="text-xs font-semibold text-[#017E84]">
                {user.role === 'admin' ? 'Organizer Admin' : 'Attendee'}
              </p>
            </div>
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
            {user.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin Console
              </NavLink>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D7D0DC] px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F8F7F9]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
