'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';

export default function CategoriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest('/categories', { auth: false }),
  });
  const categories = data?.data || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Handcrafted Ranges</span>
        <h1 className="mt-2 font-display text-4xl font-bold text-chocolate">Our Collections</h1>
        <div className="gold-divider mx-auto mt-4" />
      </div>

      {isLoading ? (
        <div className="grid gap-8 md:grid-cols-2">
          {[...Array(4)].map((_, i) => <div key={i} className="h-72 rounded-3xl bg-cream-soft animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group luxury-card grid overflow-hidden sm:grid-cols-2 hover:border-gold/60"
            >
              <div className="aspect-[4/3] sm:aspect-auto overflow-hidden">
                <img
                  src={cat.imageUrl || '/images/choco-chunk.jpg'}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col justify-center p-7">
                <span className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold">
                  {cat._count?.products ?? 0} Treats
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-chocolate">{cat.name}</h2>
                <p className="mt-2 text-sm text-chocolate/75 leading-relaxed">{cat.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-coffee group-hover:text-gold-dark">
                  Explore Collection <i className="fa-solid fa-arrow-right text-xs" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
