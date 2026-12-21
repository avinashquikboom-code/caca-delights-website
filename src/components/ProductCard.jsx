'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, formatINR } from '@/lib/api';
import { useAuth, useToast } from './Providers';
import { useRouter } from 'next/navigation';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const qc = useQueryClient();
  const [wishlisted, setWishlisted] = useState(false);

  const primaryImage = product.images?.[0]?.url || '/images/choco-chunk.jpg';
  const defaultVariant = product.variants?.[0];

  const addToCartMutation = useMutation({
    mutationFn: () =>
      apiRequest('/cart/items', {
        method: 'POST',
        body: {
          productId: product.id,
          variantId: defaultVariant.id,
          quantity: 1,
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
      toast(`${product.name} added to bag`);
    },
    onError: (err) => toast(err.message, 'error'),
  });

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Please sign in to add items to your bag', 'info');
      router.push('/login');
      return;
    }
    if (!defaultVariant) return;
    addToCartMutation.mutate();
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Sign in to save favorites', 'info');
      router.push('/login');
      return;
    }
    try {
      if (wishlisted) {
        await apiRequest(`/wishlist/${product.id}`, { method: 'DELETE' });
        setWishlisted(false);
        toast('Removed from wishlist', 'info');
      } else {
        await apiRequest(`/wishlist/${product.id}`, { method: 'POST' });
        setWishlisted(true);
        toast('Saved to wishlist');
      }
      qc.invalidateQueries({ queryKey: ['wishlist'] });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group luxury-card flex flex-col overflow-hidden hover:-translate-y-1 hover:border-gold/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-chocolate-deep">
        <img
          src={primaryImage}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/60 via-transparent to-transparent" />

        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-chocolate-deep shadow">
            {product.badge}
          </span>
        )}

        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-chocolate-deep/65 text-cream backdrop-blur-sm transition hover:bg-gold hover:text-chocolate-deep"
        >
          <i className={`${wishlisted ? 'fa-solid text-gold' : 'fa-regular'} fa-heart text-xs`} />
        </button>

        {product.isEggless && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-cream/90 px-2.5 py-0.5 text-[10px] font-semibold text-chocolate">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
            100% Eggless
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-coffee/80">
          <span>{product.category?.name || 'Bakery'}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-chocolate">
            <i className="fa-solid fa-star text-gold text-[10px]" />
            {Number(product.ratingAvg || 4.9).toFixed(1)}
          </span>
        </div>

        <h3 className="mt-1.5 font-display text-lg font-semibold text-chocolate group-hover:text-coffee transition">
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-chocolate/70">
          {product.shortDesc}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-chocolate">
              {formatINR(defaultVariant?.price || product.basePrice)}
            </span>
            {product.compareAtPrice && (
              <span className="ml-2 text-xs text-chocolate/45 line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={addToCartMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-full bg-chocolate px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-gold hover:text-chocolate-deep disabled:opacity-60"
          >
            <i className="fa-solid fa-plus text-[10px]" />
            {addToCartMutation.isPending ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}
