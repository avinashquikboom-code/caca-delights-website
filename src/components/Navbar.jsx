'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import { useAuth } from './Providers';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: cartData } = useQuery({
    queryKey: ['cart'],
    queryFn: () => apiRequest('/cart'),
    enabled: Boolean(user),
  });

  const itemCount = cartData?.data?.itemCount || 0;

  const links = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/categories', label: 'Collections' },
    { href: '/track-order', label: 'Track Order' },
    { href: '/about', label: 'Our Story' },
    { href: '/contact', label: 'Contact' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-chocolate-deep/95 text-cream backdrop-blur-md">
      {/* Announcement Bar */}
      <div className="bg-gradient-to-r from-chocolate via-coffee to-chocolate py-1.5 text-center text-[11px] font-medium tracking-wider text-gold-light">
        <i className="fa-solid fa-sparkles mr-1.5 text-[10px]" />
        Complimentary express shipping above ₹999 · Use code <span className="font-bold text-cream">CASA15</span> for 15% off
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/70 bg-coffee text-gold shadow-gold transition-transform group-hover:scale-105">
            <i className="fa-solid fa-cookie-bite text-lg" />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-[0.14em] text-cream leading-none">
              CASA DELIGHTS
            </div>
            <div className="text-[9px] uppercase tracking-[0.26em] text-gold-light/80 mt-0.5">
              Artisanal Bakery
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm font-medium tracking-wide transition-colors hover:text-gold ${
                pathname === l.href ? 'text-gold' : 'text-cream/85'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-cream/90 hover:border-gold hover:text-gold transition"
          >
            <i className="fa-solid fa-magnifying-glass text-sm" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-cream/90 hover:border-gold hover:text-gold transition"
          >
            <i className="fa-regular fa-heart text-sm" />
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-coffee text-gold hover:bg-gold hover:text-chocolate-deep transition"
          >
            <i className="fa-solid fa-bag-shopping text-sm" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-chocolate-deep">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/account"
                className="flex items-center gap-2 rounded-full border border-cream/20 px-3 py-1.5 text-xs font-medium text-cream hover:border-gold hover:text-gold transition"
              >
                <i className="fa-regular fa-user text-gold" />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                title="Logout"
                className="text-cream/60 hover:text-gold px-1.5 transition"
              >
                <i className="fa-solid fa-right-from-bracket text-sm" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-chocolate-deep hover:bg-gold-light transition"
            >
              <i className="fa-regular fa-user" />
              Sign In
            </Link>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream"
          >
            <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
        </div>
      </div>

      {/* Expandable Search */}
      {searchOpen && (
        <div className="border-t border-gold/20 bg-chocolate px-4 py-3">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dark chocolate, pistachio, gift boxes..."
              className="w-full rounded-full border border-gold/30 bg-chocolate-deep px-5 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
              autoFocus
            />
            <button type="submit" className="btn-gold py-2.5 px-5">
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-gold/20 bg-chocolate-deep px-4 pb-5 pt-3">
          <nav className="flex flex-col gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-cream/90 hover:bg-coffee"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-cream/10 pt-3">
              <Link
                href={user ? '/account' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="btn-gold flex-1 py-2.5 text-xs"
              >
                {user ? 'My Account' : 'Sign In / Join'}
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="btn-outline-gold flex-1 py-2.5 text-xs"
              >
                Wishlist
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
