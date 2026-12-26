import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  CalendarClock,
  ReceiptIndianRupee,
  Lock,
  Mail,
  Sun,
  Moon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginScreen() {
  const { loginWithEmail, showToast, theme, toggleTheme } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail({ email, password });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
      showToast(err.message || 'Sign in failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      {/* Live Animated Aurora Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-aurora-a absolute -top-32 -left-24 w-[36rem] h-[36rem] rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="animate-aurora-b absolute bottom-0 -right-24 w-[34rem] h-[34rem] rounded-full bg-violet-500/25 blur-3xl" />
        <div className="animate-aurora-c top-1/3 left-1/3 absolute w-[26rem] h-[26rem] rounded-full bg-emerald-400/15 blur-3xl" />
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition cursor-pointer"
      >
        {theme === 'dark' ? (
          <>
            <Sun className="w-3.5 h-3.5 text-amber-300" /> Light Mode
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-indigo-200" /> Dark Mode
          </>
        )}
      </button>
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Hero */}
        <div className="lg:col-span-6 text-white space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-extrabold text-sm shadow-lg">
                PP
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                PayPulse <span className="text-indigo-400">HR</span>
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Attendance, Leave &amp; Payroll in One Place
            </h1>
            <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
              Manage employee profiles, daily check-ins, leave approvals, salary structures, and monthly payslips with role-based access and AI-powered insights.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <Users className="w-5 h-5 text-indigo-400 mb-2" />
              <p className="text-xs font-semibold text-white">Role-Based Access</p>
              <p className="text-[11px] text-slate-400 mt-0.5">HR, Manager, Payroll &amp; Employee</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <CalendarClock className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-xs font-semibold text-white">Live Attendance</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Check-in timer &amp; monthly heatmap</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <ReceiptIndianRupee className="w-5 h-5 text-amber-400 mb-2" />
              <p className="text-xs font-semibold text-white">Smart Payroll</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Payslip explainer &amp; PDF export</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Authenticated via Express JWT &amp; PostgreSQL/PGlite backend API.</span>
          </div>
        </div>

        {/* Right Sign In Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Sign in to your workspace</h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered work email and password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email ID</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
