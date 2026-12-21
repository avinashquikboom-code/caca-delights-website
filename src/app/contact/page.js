'use client';

import { useState } from 'react';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/components/Providers';

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await apiRequest('/support', { method: 'POST', auth: false, body: form });
      toast('Message received! Our concierge will respond shortly.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Concierge Desk</span>
        <h1 className="mt-2 font-display text-4xl font-bold text-chocolate">Contact & Corporate Gifting</h1>
        <div className="gold-divider mx-auto mt-4" />
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="luxury-card p-8 bg-chocolate text-cream border-gold/30 space-y-5">
          <h2 className="font-display text-2xl font-bold text-gold">Pali Hill Atelier</h2>
          <p className="text-sm text-cream/80">
            Planning a wedding hamper, festive corporate order, or custom tasting box? Reach out to our concierge team directly.
          </p>
          <div className="space-y-3 text-sm pt-2">
            <p><i className="fa-solid fa-location-dot text-gold mr-2.5" />Bandra West, Mumbai 400050</p>
            <p><i className="fa-solid fa-envelope text-gold mr-2.5" />concierge@casadelights.in</p>
            <p><i className="fa-solid fa-phone text-gold mr-2.5" />+91 22 4890 2211</p>
            <p><i className="fa-solid fa-clock text-gold mr-2.5" />Tue – Sun · 10:00 AM – 8:00 PM IST</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="luxury-card p-8 space-y-4">
          <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <input required placeholder="Subject (e.g. Corporate Gift Order)" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <textarea required rows={4} minLength={10} placeholder="How can we help you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
          <button type="submit" disabled={sending} className="btn-gold w-full py-3.5">
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
