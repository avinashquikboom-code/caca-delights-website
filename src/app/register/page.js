'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth, useToast } from '@/components/Providers';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast('Account created! Welcome to Casa Delights.');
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
          <h1 className="font-display text-3xl font-bold text-chocolate">Join Casa Delights</h1>
          <p className="mt-1 text-sm text-chocolate/65">Enjoy 15% off your first box with CASA15</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <input required minLength={8} type="password" placeholder="Password (min 8 characters)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-chocolate/70">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-coffee underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
