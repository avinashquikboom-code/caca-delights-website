'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, formatINR } from '@/lib/api';
import { useAuth, useToast } from '@/components/Providers';

export default function AccountPage() {
  const { user, authReady, logout } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState('orders');
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const { data: ordersRes } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => apiRequest('/orders/my'),
    enabled: Boolean(user),
  });

  const { data: addressesRes } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => apiRequest('/addresses'),
    enabled: Boolean(user),
  });

  const addAddress = useMutation({
    mutationFn: () => apiRequest('/addresses', { method: 'POST', body: addrForm }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['addresses'] });
      setAddrForm({ label: 'Home', fullName: '', phone: '', line1: '', city: '', state: '', pincode: '' });
      toast('Address saved!');
    },
    onError: (err) => toast(err.message, 'error'),
  });

  if (!authReady) return <div className="p-20 text-center">Loading...</div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-chocolate">Welcome to Casa Delights</h1>
        <p className="mt-2 text-sm text-chocolate/70">Sign in to manage orders, addresses, and loyalty rewards.</p>
        <Link href="/login" className="btn-gold mt-6">Sign In</Link>
      </div>
    );
  }

  const orders = ordersRes?.data?.items || [];
  const addresses = addressesRes?.data || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="luxury-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 mb-8 bg-gradient-to-r from-chocolate to-coffee text-cream border-gold/30">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold-light">Member Profile</p>
          <h1 className="font-display text-3xl font-bold mt-1">{user.name}</h1>
          <p className="text-sm text-cream/75">{user.email} {user.phone ? `· ${user.phone}` : ''}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-xl border border-gold/40 bg-chocolate-deep/60 px-4 py-2.5 text-center">
            <div className="text-lg font-bold text-gold">{user.loyaltyPoints ?? 0}</div>
            <div className="text-[10px] uppercase tracking-wider text-cream/70">Reward Points</div>
          </div>
          <button onClick={logout} className="btn-outline-gold text-xs py-2 px-4">Logout</button>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          ['orders', 'Order History'],
          ['addresses', 'Saved Addresses'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              tab === id ? 'bg-chocolate text-gold' : 'bg-cream-soft border border-chocolate/15 text-chocolate'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="luxury-card p-12 text-center">
              <p className="font-display text-xl text-chocolate">No orders yet</p>
              <Link href="/shop" className="btn-gold mt-4">Start Shopping</Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="luxury-card p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2 border-b border-chocolate/10 pb-3">
                  <div>
                    <span className="font-display font-bold text-chocolate text-lg">{order.orderNumber}</span>
                    <span className="ml-3 text-xs text-chocolate/55">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-gold/25 px-3 py-0.5 text-[11px] font-bold text-coffee">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="font-bold text-chocolate">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
                <div className="text-xs text-chocolate/75 space-y-1">
                  {order.items?.map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>{i.quantity} × {i.productName} ({i.variantName})</span>
                      <span>{formatINR(i.totalPrice)}</span>
                    </div>
                  ))}
                </div>
                {order.shipment?.awbCode && (
                  <div className="text-xs text-coffee font-medium">
                    <i className="fa-solid fa-truck-fast text-gold mr-1.5" />
                    AWB: {order.shipment.awbCode} ({order.shipment.courierName})
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="luxury-card p-5">
                <div className="font-bold text-chocolate">{addr.fullName} <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px]">{addr.label}</span></div>
                <p className="text-sm text-chocolate/75 mt-1">{addr.line1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                <p className="text-xs text-chocolate/60 mt-1">Phone: {addr.phone}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); addAddress.mutate(); }}
            className="luxury-card p-6 space-y-3 h-fit"
          >
            <h3 className="font-display text-lg font-bold text-chocolate">Add New Address</h3>
            <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <input required placeholder="Street Address" value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
              <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            </div>
            <input required pattern="\d{6}" placeholder="6-digit Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <button type="submit" className="btn-gold w-full py-3">Save Address</button>
          </form>
        </div>
      )}
    </div>
  );
}
