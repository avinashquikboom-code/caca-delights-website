'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth, useToast } from '@/components/Providers';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState('meera@casadelights.in');
  const [password, setPassword] = useState('CasaGuest@2026');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast('Welcome back to Casa Delights!');
      router.push('/account');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="luxury-card p-8">
        <div className="text-center mb-7">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-chocolate text-gold">
            <i className="fa-solid fa-cookie-bite text-xl" />
          </div>
          <h1 className="font-display text-3xl font-bold text-chocolate">Sign In</h1>
          <p className="mt-1 text-sm text-chocolate/65">Access your orders, wishlist & rewards</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-coffee">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-coffee">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-chocolate/70">
          New to Casa Delights?{' '}
          <Link href="/register" className="font-semibold text-coffee hover:text-gold-dark underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
