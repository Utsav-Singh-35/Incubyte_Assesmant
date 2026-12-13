import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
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
          <h1 className="mt-5 text-2xl font-extrabold text-[#1F242D]">Create your account</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Reserve verified tickets in INR across Indian venues
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-sm font-semibold text-[#374151]">
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Deshmukh"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3.5 py-2.5 text-sm text-[#1F242D]"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-semibold text-[#374151]">
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@example.in"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3.5 py-2.5 text-sm text-[#1F242D]"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-semibold text-[#374151]"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D7D0DC] px-3.5 py-2.5 text-sm text-[#1F242D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#714B67] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#5D3B54] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#4B5563]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#714B67] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
