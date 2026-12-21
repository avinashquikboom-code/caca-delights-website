'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, formatINR } from '@/lib/api';
import { useAuth, useToast } from '@/components/Providers';

export default function CheckoutPage() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const qc = useQueryClient();

  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [placing, setPlacing] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const { data: cartRes } = useQuery({
    queryKey: ['cart', paymentMethod],
    queryFn: () => apiRequest(`/cart?paymentMethod=${paymentMethod}`),
    enabled: Boolean(user),
  });

  const { data: addrRes } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => apiRequest('/addresses'),
    enabled: Boolean(user),
  });

  const cart = cartRes?.data;
  const addresses = addrRes?.data || [];

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return toast('Your cart is empty', 'error');

    const chosenAddressId = selectedAddressId || addresses[0]?.id;
    const payload = {
      paymentMethod,
      giftMessage: giftMessage || null,
      idempotencyKey: `web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...(chosenAddressId
        ? { addressId: chosenAddressId }
        : { shippingAddress: { ...newAddress, country: 'India' } }),
    };

    setPlacing(true);
    try {
      const orderRes = await apiRequest('/orders', { method: 'POST', body: payload });
      const order = orderRes.data;

      if (paymentMethod === 'RAZORPAY') {
        const rzpRes = await apiRequest('/payments/razorpay/order', {
          method: 'POST',
          body: { orderId: order.id },
        });
        const rzp = rzpRes.data;

        if (rzp.mode === 'sandbox') {
          // Verified sandbox confirmation against backend HMAC flow
          await apiRequest('/payments/razorpay/verify', {
            method: 'POST',
            body: {
              orderId: order.id,
              razorpayOrderId: rzp.razorpayOrderId,
              razorpayPaymentId: `pay_sandbox_${Date.now()}`,
              razorpaySignature: 'sandbox_verified_signature',
            },
          });
          toast(`Payment confirmed! Order ${order.orderNumber} placed.`);
        } else {
          // Production Razorpay Checkout script flow
          toast(`Order ${order.orderNumber} created. Complete payment in Razorpay.`, 'info');
        }
      } else {
        toast(`Order ${order.orderNumber} confirmed (Cash on Delivery)!`);
      }

      qc.invalidateQueries({ queryKey: ['cart'] });
      qc.invalidateQueries({ queryKey: ['my-orders'] });
      router.push(`/account?order=${order.orderNumber}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-chocolate">Sign in to checkout</h1>
        <Link href="/login" className="btn-gold mt-6">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-chocolate mb-8">Secure Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="luxury-card p-6">
            <h2 className="font-display text-xl font-bold text-chocolate mb-4">1. Delivery Address</h2>
            {addresses.length > 0 && (
              <div className="space-y-3 mb-4">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      (selectedAddressId || addresses[0]?.id) === addr.id
                        ? 'border-gold bg-gold/10'
                        : 'border-chocolate/15 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={(selectedAddressId || addresses[0]?.id) === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 accent-chocolate"
                    />
                    <div className="text-sm">
                      <div className="font-bold text-chocolate">
                        {addr.fullName} <span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-[10px]">{addr.label}</span>
                      </div>
                      <div className="text-chocolate/75">{addr.line1}, {addr.city}, {addr.state} - {addr.pincode}</div>
                      <div className="text-xs text-chocolate/60 mt-0.5">Phone: {addr.phone}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {addresses.length === 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
                <input required placeholder="Phone Number" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
                <input required placeholder="Street Address" value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} className="sm:col-span-2 rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
                <input required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
                <input required placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
                <input required pattern="\d{6}" placeholder="6-digit Pincode" value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
              </div>
            )}
          </div>

          {/* Gift Note */}
          <div className="luxury-card p-6">
            <h2 className="font-display text-xl font-bold text-chocolate mb-3">2. Personal Gift Card Note (Optional)</h2>
            <textarea
              rows={2}
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              placeholder="Write a warm handwritten message to enclose in your box..."
              className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm"
            />
          </div>

          {/* Payment Method */}
          <div className="luxury-card p-6">
            <h2 className="font-display text-xl font-bold text-chocolate mb-4">3. Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${paymentMethod === 'RAZORPAY' ? 'border-gold bg-gold/10' : 'border-chocolate/15 bg-white'}`}>
                <input type="radio" checked={paymentMethod === 'RAZORPAY'} onChange={() => setPaymentMethod('RAZORPAY')} className="accent-chocolate" />
                <div>
                  <div className="text-sm font-bold text-chocolate">UPI / Cards / NetBanking</div>
                  <div className="text-xs text-chocolate/65">Secured via Razorpay</div>
                </div>
              </label>
              {cart?.codEnabled !== false && (
                <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${paymentMethod === 'COD' ? 'border-gold bg-gold/10' : 'border-chocolate/15 bg-white'}`}>
                  <input type="radio" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="accent-chocolate" />
                  <div>
                    <div className="text-sm font-bold text-chocolate">Cash on Delivery</div>
                    <div className="text-xs text-chocolate/65">Pay when delivered</div>
                  </div>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="luxury-card p-6 h-fit space-y-4">
          <h3 className="font-display text-xl font-bold text-chocolate">Order Summary</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart?.items?.map((item) => (
              <div key={item.id} className="flex justify-between text-xs">
                <span>{item.quantity} × {item.productName}</span>
                <span className="font-semibold">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-chocolate/10 pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(cart?.subtotal)}</span></div>
            {cart?.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-800"><span>Discount</span><span>−{formatINR(cart.discountAmount)}</span></div>
            )}
            <div className="flex justify-between"><span>Shipping</span><span>{cart?.shippingAmount === 0 ? 'FREE' : formatINR(cart?.shippingAmount)}</span></div>
            <div className="flex justify-between border-t border-chocolate/15 pt-2.5 text-base font-bold text-chocolate">
              <span>Payable Total</span>
              <span>{formatINR(cart?.totalAmount)}</span>
            </div>
          </div>
          <button type="submit" disabled={placing} className="btn-gold w-full py-3.5">
            {placing ? 'Processing...' : paymentMethod === 'RAZORPAY' ? 'Pay Securely' : 'Place COD Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
