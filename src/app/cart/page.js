'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, formatINR } from '@/lib/api';
import { useAuth, useToast } from '@/components/Providers';

export default function CartPage() {
  const { user, authReady } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [couponInput, setCouponInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: () => apiRequest('/cart'),
    enabled: Boolean(user),
  });

  const cart = data?.data;

  const updateQty = useMutation({
    mutationFn: ({ itemId, quantity }) =>
      apiRequest(`/cart/items/${itemId}`, { method: 'PATCH', body: { quantity } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
    onError: (err) => toast(err.message, 'error'),
  });

  const removeItem = useMutation({
    mutationFn: (itemId) => apiRequest(`/cart/items/${itemId}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
      toast('Item removed from bag', 'info');
    },
  });

  const applyCoupon = useMutation({
    mutationFn: (code) => apiRequest('/cart/coupon', { method: 'POST', body: { code } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
      toast('Coupon updated!');
    },
    onError: (err) => toast(err.message, 'error'),
  });

  if (!authReady) return <div className="p-20 text-center">Loading...</div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <i className="fa-solid fa-bag-shopping text-4xl text-gold mb-4" />
        <h1 className="font-display text-3xl font-bold text-chocolate">Sign in to view your bag</h1>
        <p className="mt-2 text-sm text-chocolate/70">Save your favorite cookie assortments and breeze through checkout.</p>
        <Link href="/login" className="btn-gold mt-6">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-chocolate mb-8">Your Shopping Bag</h1>

      {isLoading ? (
        <div className="h-64 rounded-2xl bg-cream-soft animate-pulse" />
      ) : !cart || cart.items.length === 0 ? (
        <div className="luxury-card p-16 text-center">
          <i className="fa-solid fa-cookie-bite text-5xl text-gold mb-4" />
          <h2 className="font-display text-2xl font-bold text-chocolate">Your bag is empty</h2>
          <p className="mt-2 text-sm text-chocolate/70">Discover freshly baked dark chocolate, pistachio, and caramel delights.</p>
          <Link href="/shop" className="btn-gold mt-6">Explore Menu</Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="luxury-card p-4 sm:p-5 flex gap-4 items-center">
                <img
                  src={item.imageUrl || '/images/choco-chunk.jpg'}
                  alt={item.productName}
                  className="h-24 w-24 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.slug}`} className="font-display text-lg font-bold text-chocolate hover:text-coffee">
                    {item.productName}
                  </Link>
                  <p className="text-xs text-chocolate/65">{item.variantName}</p>
                  <div className="mt-2 text-sm font-bold text-coffee">{formatINR(item.unitPrice)}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="inline-flex items-center rounded-full border border-chocolate/20 bg-white">
                    <button
                      onClick={() => updateQty.mutate({ itemId: item.id, quantity: Math.max(1, item.quantity - 1) })}
                      className="px-3 py-1.5 text-xs"
                    >
                      <i className="fa-solid fa-minus" />
                    </button>
                    <span className="min-w-6 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                      className="px-3 py-1.5 text-xs"
                    >
                      <i className="fa-solid fa-plus" />
                    </button>
                  </div>
                  <div className="text-sm font-bold text-chocolate">{formatINR(item.lineTotal)}</div>
                  <button
                    onClick={() => removeItem.mutate(item.id)}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="luxury-card p-6 h-fit space-y-5">
            <h3 className="font-display text-xl font-bold text-chocolate">Order Summary</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyCoupon.mutate(couponInput);
              }}
              className="flex gap-2"
            >
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Coupon code (CASA15)"
                className="flex-1 rounded-full border border-chocolate/20 bg-white px-4 py-2 text-xs focus:border-gold focus:outline-none"
              />
              <button type="submit" className="btn-chocolate py-2 px-4 text-xs">Apply</button>
            </form>

            {cart.couponCode && (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                <span><i className="fa-solid fa-tag mr-1" /> Code <strong>{cart.couponCode}</strong> applied</span>
                <button onClick={() => applyCoupon.mutate(null)} className="font-bold underline">Remove</button>
              </div>
            )}

            <div className="space-y-2.5 border-t border-chocolate/10 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-chocolate/70">Subtotal</span>
                <span className="font-semibold">{formatINR(cart.subtotal)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Discount</span>
                  <span className="font-semibold">−{formatINR(cart.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-chocolate/70">Shipping</span>
                <span className="font-semibold">{cart.shippingAmount === 0 ? 'FREE' : formatINR(cart.shippingAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-chocolate/55">
                <span>Included GST (5%)</span>
                <span>{formatINR(cart.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-chocolate/15 pt-3 text-base font-bold text-chocolate">
                <span>Total</span>
                <span>{formatINR(cart.totalAmount)}</span>
              </div>
            </div>

            <Link href="/checkout" className="btn-gold w-full py-3.5 text-center">
              Proceed to Checkout <i className="fa-solid fa-lock text-xs" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
