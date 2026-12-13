import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail, demoPassword) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F7F9] px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-[#E5E1E8] bg-white p-7 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#714B67] text-lg font-extrabold text-white">
              ep
            </span>
            <div>
              <span className="text-xl font-extrabold text-[#714B67]">EventPulse</span>
              <span className="block text-xs font-semibold text-[#017E84]">
                India Live Ticketing
              </span>
            </div>
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#1F242D]">Sign in to your account</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Book concerts, tech summits, sports, and theatre across India
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-[#374151]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@example.in"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3.5 py-2.5 text-sm text-[#1F242D]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#374151]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3.5 py-2.5 text-sm text-[#1F242D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#714B67] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#5D3B54] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 rounded-lg border border-[#E5E1E8] bg-[#F8F7F9] p-3.5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#4B5563]">
            Quick Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('user@eventpulse.com', 'User@123')}
              className="min-h-[44px] rounded-lg border border-[#D7D0DC] bg-white px-2.5 py-2 text-xs font-bold text-[#374151] hover:border-[#714B67] hover:text-[#714B67]"
            >
              Aarav (Attendee)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@eventpulse.com', 'Admin@123')}
              className="min-h-[44px] rounded-lg border border-[#D7D0DC] bg-white px-2.5 py-2 text-xs font-bold text-[#374151] hover:border-[#017E84] hover:text-[#017E84]"
            >
              Priya (Admin)
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#4B5563]">
          New to EventPulse?{' '}
          <Link to="/register" className="font-bold text-[#714B67] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
