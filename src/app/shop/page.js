'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import ProductCard from '@/components/ProductCard';

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCat = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';
  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState('bestseller');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setSearch(searchParams.get('search') || '');
    setPage(1);
  }, [searchParams]);

  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest('/categories', { auth: false }),
  });

  const queryString = new URLSearchParams({
    page: String(page),
    limit: '12',
    sort,
    ...(category ? { category } : {}),
    ...(search ? { search } : {}),
  }).toString();

  const { data: productsRes, isLoading, isError } = useQuery({
    queryKey: ['products', queryString],
    queryFn: () => apiRequest(`/products?${queryString}`, { auth: false }),
  });

  const categories = categoriesRes?.data || [];
  const items = productsRes?.data?.items || [];
  const pagination = productsRes?.data?.pagination;

  const selectCategory = (slug) => {
    setCategory(slug);
    setPage(1);
    const params = new URLSearchParams();
    if (slug) params.set('category', slug);
    if (search) params.set('search', search);
    router.replace(`/shop${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-coffee">Artisanal Menu</span>
          <h1 className="mt-1 font-display text-3xl font-bold text-chocolate sm:text-4xl">
            {category
              ? categories.find((c) => c.slug === category)?.name || 'Collection'
              : 'All Bakery Delights'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-chocolate/45" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search flavors..."
              className="rounded-full border border-chocolate/20 bg-cream-soft py-2 pl-9 pr-4 text-sm text-chocolate focus:border-gold focus:outline-none"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-chocolate/20 bg-cream-soft px-4 py-2 text-sm text-chocolate focus:border-gold focus:outline-none"
          >
            <option value="bestseller">Bestsellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          onClick={() => selectCategory('')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            !category ? 'bg-chocolate text-gold' : 'bg-cream-soft border border-chocolate/15 text-chocolate hover:border-gold'
          }`}
        >
          All Collections
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => selectCategory(cat.slug)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              category === cat.slug
                ? 'bg-chocolate text-gold'
                : 'bg-cream-soft border border-chocolate/15 text-chocolate hover:border-gold'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-96 rounded-2xl bg-cream-soft animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="luxury-card p-12 text-center">
          <i className="fa-solid fa-triangle-exclamation text-3xl text-red-700 mb-3" />
          <p className="font-display text-lg text-chocolate">Unable to load products right now.</p>
          <p className="text-sm text-chocolate/65 mt-1">Ensure the backend API is running on port 5001.</p>
        </div>
      ) : items.length === 0 ? (
        <div className="luxury-card p-12 text-center">
          <i className="fa-solid fa-cookie text-4xl text-gold mb-3" />
          <p className="font-display text-xl text-chocolate">No delights match your search</p>
          <button onClick={() => { setSearch(''); selectCategory(''); }} className="btn-gold mt-5 text-xs">
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                disabled={!pagination.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-chocolate py-2 px-4 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-chocolate/75">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                disabled={!pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="btn-chocolate py-2 px-4 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center text-chocolate">Loading menu...</div>}>
      <ShopContent />
    </Suspense>
  );
}
