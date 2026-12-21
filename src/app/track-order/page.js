'use client';

import { useState } from 'react';
import { apiRequest, formatINR } from '@/lib/api';

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await apiRequest(`/orders/track/${encodeURIComponent(orderNumber.trim())}`, { auth: false });
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const steps = ['PENDING', 'CONFIRMED', 'PREPARING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  const currentIndex = result ? steps.indexOf(result.status) : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="text-center mb-10">
        <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Real-Time Tracking</span>
        <h1 className="mt-2 font-display text-4xl font-bold text-chocolate">Track Your Order</h1>
        <p className="mt-2 text-sm text-chocolate/70">Enter your Casa Delights order number (e.g. CD-261216-G7H8I9)</p>
      </div>

      <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="CD-XXXXXX-XXXXXX"
          className="flex-1 rounded-full border border-chocolate/20 bg-cream-soft px-6 py-3.5 text-sm font-medium focus:border-gold focus:outline-none"
        />
        <button type="submit" disabled={loading} className="btn-gold px-8 py-3.5">
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 text-center">{error}</div>
      )}

      {result && (
        <div className="luxury-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-chocolate/10 pb-4">
            <div>
              <div className="text-xs text-chocolate/60">Order Number</div>
              <div className="font-display text-xl font-bold text-chocolate">{result.orderNumber}</div>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-gold/25 px-3.5 py-1 text-xs font-bold text-coffee">
                {result.status.replace(/_/g, ' ')}
              </span>
              <div className="text-sm font-bold text-chocolate mt-1">{formatINR(result.totalAmount)}</div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
            {steps.map((s, idx) => (
              <div key={s} className="flex flex-col items-center gap-1.5">
                <div
                  className={`h-3 w-full rounded-full ${
                    idx <= currentIndex ? 'bg-gold' : 'bg-chocolate/15'
                  }`}
                />
                <span className={idx <= currentIndex ? 'font-bold text-chocolate' : 'text-chocolate/40'}>
                  {s.split('_')[0]}
                </span>
              </div>
            ))}
          </div>

          {result.shipment?.awbCode && (
            <div className="rounded-xl bg-cream-dark/45 p-4 text-sm flex flex-wrap justify-between gap-2">
              <div>
                <div className="text-xs text-chocolate/60">Courier & AWB</div>
                <div className="font-bold text-chocolate">{result.shipment.courierName} · {result.shipment.awbCode}</div>
              </div>
              {result.shipment.events?.[0] && (
                <div className="text-xs text-chocolate/75">{result.shipment.events[0].description}</div>
              )}
            </div>
          )}

          <div className="space-y-2">
            {result.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{item.quantity} × {item.productName} ({item.variantName})</span>
                <span className="font-semibold">{formatINR(item.totalPrice)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
