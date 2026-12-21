'use client';

import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, formatINR } from '@/lib/api';
import { useAuth, useToast } from '@/components/Providers';

export default function WishlistPage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => apiRequest('/wishlist'),
    enabled: Boolean(user),
  });

  const removeMutation = useMutation({
    mutationFn: (productId) => apiRequest(`/wishlist/${productId}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wishlist'] });
      toast('Removed from wishlist', 'info');
    },
  });

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <i className="fa-regular fa-heart text-4xl text-gold mb-4" />
        <h1 className="font-display text-3xl font-bold text-chocolate">Sign in to view your wishlist</h1>
        <Link href="/login" className="btn-gold mt-6">Sign In</Link>
      </div>
    );
  }

  const items = data?.data || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-chocolate mb-8">Saved Delights</h1>
      {isLoading ? (
        <div className="h-64 rounded-2xl bg-cream-soft animate-pulse" />
      ) : items.length === 0 ? (
        <div className="luxury-card p-14 text-center">
          <p className="font-display text-xl text-chocolate">Your wishlist is empty</p>
          <Link href="/shop" className="btn-gold mt-5">Browse Cookies</Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((w) => (
            <div key={w.id} className="luxury-card overflow-hidden flex flex-col">
              <Link href={`/products/${w.product.slug}`}>
                <img
                  src={w.product.images?.[0]?.url || '/images/choco-chunk.jpg'}
                  alt={w.product.name}
                  className="aspect-[4/3] w-full object-cover"
                />
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-display font-bold text-chocolate">{w.product.name}</h3>
                <p className="text-sm font-semibold text-coffee mt-1">{formatINR(w.product.basePrice)}</p>
                <div className="mt-auto pt-3 flex gap-2">
                  <Link href={`/products/${w.product.slug}`} className="btn-gold flex-1 py-2 text-xs">View</Link>
                  <button
                    onClick={() => removeMutation.mutate(w.productId)}
                    className="rounded-full border border-chocolate/20 px-3 py-2 text-xs text-red-700 hover:bg-red-50"
                  >
                    <i className="fa-solid fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
