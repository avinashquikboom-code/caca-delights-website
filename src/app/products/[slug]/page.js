'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, formatINR } from '@/lib/api';
import { useAuth, useToast } from '@/components/Providers';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuth();
  const toast = useToast();

  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiRequest(`/products/${slug}`, { auth: false }),
  });

  const product = data?.data;
  useEffect(() => {
    if (product?.variants?.length && !selectedVariantId) {
      setSelectedVariantId(product.variants[0].id);
    }
  }, [product, selectedVariantId]);

  const variant = product?.variants?.find((v) => v.id === selectedVariantId) || product?.variants?.[0];
  const availableStock = (variant?.inventory?.quantity ?? 0) - (variant?.inventory?.reservedQty ?? 0);

  const addMutation = useMutation({
    mutationFn: () =>
      apiRequest('/cart/items', {
        method: 'POST',
        body: { productId: product.id, variantId: variant.id, quantity: qty },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
      toast(`${qty} × ${product.name} added to bag`);
    },
    onError: (err) => toast(err.message, 'error'),
  });

  const checkPincode = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest(`/shipments/serviceability?pincode=${pincode}`, { auth: false });
      setDeliveryInfo(res.data);
    } catch (err) {
      toast(err.message, 'error');
      setDeliveryInfo(null);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: { productId: product.id, ...reviewForm },
      });
      toast('Thank you for your review!');
      setReviewForm({ rating: 5, title: '', comment: '' });
      qc.invalidateQueries({ queryKey: ['product', slug] });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (isLoading) {
    return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-chocolate">Loading creation...</div>;
  }
  if (isError || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-chocolate">Product Not Found</h1>
        <Link href="/shop" className="btn-gold mt-5">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 text-xs text-chocolate/65">
        <Link href="/" className="hover:text-gold-dark">Home</Link> /{' '}
        <Link href="/shop" className="hover:text-gold-dark">Shop</Link> /{' '}
        <span className="text-chocolate font-medium">{product.name}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="luxury-card overflow-hidden bg-chocolate-deep">
          <img
            src={product.images?.[0]?.url || '/images/choco-chunk.jpg'}
            alt={product.name}
            className="h-full w-full max-h-[540px] object-cover"
          />
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-coffee">
              {product.category?.name}
            </span>
            {product.badge && (
              <span className="rounded-full bg-gold/25 px-3 py-0.5 text-[11px] font-bold text-coffee">
                {product.badge}
              </span>
            )}
            {product.isEggless && (
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-semibold text-emerald-900">
                100% Eggless
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold text-chocolate sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1 text-gold">
              {[...Array(5)].map((_, i) => (
                <i key={i} className={`fa-solid fa-star text-xs ${i < Math.round(Number(product.ratingAvg || 5)) ? '' : 'opacity-30'}`} />
              ))}
            </span>
            <span className="font-semibold text-chocolate">{Number(product.ratingAvg || 4.9).toFixed(1)}</span>
            <span className="text-chocolate/55">({product.reviews?.length || 0} reviews)</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-chocolate">
              {formatINR(variant?.price || product.basePrice)}
            </span>
            {(variant?.compareAtPrice || product.compareAtPrice) && (
              <span className="text-lg text-chocolate/40 line-through">
                {formatINR(variant?.compareAtPrice || product.compareAtPrice)}
              </span>
            )}
            <span className="text-xs text-chocolate/60">(incl. GST)</span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-chocolate/80">{product.description}</p>

          {/* Variant selector */}
          <div className="mt-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-coffee">Select Box Size</label>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.variants?.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-xl border px-4 py-2.5 text-left transition ${
                    variant?.id === v.id
                      ? 'border-gold bg-chocolate text-cream shadow-gold'
                      : 'border-chocolate/20 bg-cream-soft text-chocolate hover:border-gold'
                  }`}
                >
                  <div className="text-xs font-bold">{v.name}</div>
                  <div className={`text-[11px] ${variant?.id === v.id ? 'text-gold-light' : 'text-chocolate/65'}`}>
                    {formatINR(v.price)}
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-chocolate/65">
              {availableStock > 10
                ? 'In stock & freshly baked on order'
                : availableStock > 0
                ? `Only ${availableStock} box(es) left in today's batch!`
                : 'Currently sold out'}
            </p>
          </div>

          {/* Quantity & CTA */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-chocolate/20 bg-cream-soft">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-2.5 text-chocolate hover:text-gold-dark"
              >
                <i className="fa-solid fa-minus text-xs" />
              </button>
              <span className="min-w-8 text-center text-sm font-bold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(Math.max(1, availableStock), q + 1))}
                className="px-4 py-2.5 text-chocolate hover:text-gold-dark"
              >
                <i className="fa-solid fa-plus text-xs" />
              </button>
            </div>

            <button
              disabled={availableStock <= 0 || addMutation.isPending}
              onClick={() => {
                if (!user) {
                  toast('Please sign in to add items to your bag', 'info');
                  return router.push('/login');
                }
                addMutation.mutate();
              }}
              className="btn-gold flex-1 py-3.5 disabled:opacity-50"
            >
              <i className="fa-solid fa-bag-shopping" />
              {addMutation.isPending ? 'Adding...' : 'Add to Bag'}
            </button>
          </div>

          {/* Shiprocket Pincode Checker */}
          <div className="mt-7 rounded-2xl border border-chocolate/10 bg-cream-soft p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-coffee mb-2">
              <i className="fa-solid fa-truck-fast text-gold mr-1.5" />
              Check Delivery Availability
            </div>
            <form onSubmit={checkPincode} className="flex gap-2">
              <input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit pincode"
                className="flex-1 rounded-full border border-chocolate/20 bg-white px-4 py-2 text-sm focus:border-gold focus:outline-none"
              />
              <button type="submit" className="btn-chocolate py-2 px-5 text-xs">Check</button>
            </form>
            {deliveryInfo && (
              <div className="mt-3 text-xs text-emerald-800 flex items-center gap-2">
                <i className="fa-solid fa-circle-check" />
                <span>
                  Deliverable to <strong>{deliveryInfo.pincode}</strong> in ~{deliveryInfo.estimatedDays} days via{' '}
                  {deliveryInfo.couriers?.[0]?.courierName || 'Express Courier'}.
                </span>
              </div>
            )}
          </div>

          {/* Ingredients / Shelf Life */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 text-xs">
            {product.ingredients && (
              <div className="rounded-xl bg-cream-dark/40 p-3.5">
                <div className="font-bold text-chocolate mb-1">Ingredients</div>
                <div className="text-chocolate/75">{product.ingredients}</div>
              </div>
            )}
            {product.shelfLife && (
              <div className="rounded-xl bg-cream-dark/40 p-3.5">
                <div className="font-bold text-chocolate mb-1">Shelf Life & Care</div>
                <div className="text-chocolate/75">{product.shelfLife}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid gap-10 lg:grid-cols-3 border-t border-chocolate/10 pt-12">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display text-2xl font-bold text-chocolate">Customer Reviews</h2>
          {(product.reviews || []).length === 0 ? (
            <p className="text-sm text-chocolate/65">Be the first to share your tasting notes!</p>
          ) : (
            product.reviews.map((r) => (
              <div key={r.id} className="luxury-card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex text-gold text-xs gap-1">
                    {[...Array(r.rating)].map((_, i) => <i key={i} className="fa-solid fa-star" />)}
                  </div>
                  <span className="text-xs text-chocolate/55">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                {r.title && <h4 className="mt-2 font-semibold text-chocolate">{r.title}</h4>}
                <p className="mt-1 text-sm text-chocolate/80">{r.comment}</p>
                <p className="mt-2 text-xs font-medium text-coffee">— {r.customer?.user?.name || 'Guest'}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={submitReview} className="luxury-card p-6 h-fit">
          <h3 className="font-display text-lg font-bold text-chocolate mb-4">Write a Review</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-coffee">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-sm"
              >
                <option value={5}>5 Stars — Divine</option>
                <option value={4}>4 Stars — Lovely</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Poor</option>
              </select>
            </div>
            <input
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              placeholder="Headline (optional)"
              className="w-full rounded-xl border border-chocolate/20 bg-white px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your tasting experience..."
              className="w-full rounded-xl border border-chocolate/20 bg-white px-3.5 py-2.5 text-sm"
            />
            <button type="submit" className="btn-chocolate w-full py-2.5 text-xs">
              Submit Review
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
