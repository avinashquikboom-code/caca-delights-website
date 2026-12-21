'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { apiRequest } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { useToast } from '@/components/Providers';

const Cookie3DScene = dynamic(() => import('@/components/Cookie3DScene'), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] sm:h-[420px] lg:h-[480px] flex items-center justify-center">
      <div className="h-44 w-44 rounded-full border-2 border-gold/40 border-t-gold animate-spin" />
    </div>
  ),
});

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const pageRef = useRef(null);
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest('/categories', { auth: false }),
  });

  const { data: bestsellersRes, isLoading: loadingBestsellers } = useQuery({
    queryKey: ['products', 'bestsellers'],
    queryFn: () => apiRequest('/products?bestseller=true&limit=8', { auth: false }),
  });

  const { data: reviewsRes } = useQuery({
    queryKey: ['reviews', 'featured'],
    queryFn: () => apiRequest('/reviews?featured=true', { auth: false }),
  });

  const categories = categoriesRes?.data || [];
  const bestsellers = bestsellersRes?.data?.items || [];
  const reviews = reviewsRes?.data || [];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.utils.toArray('.reveal-section').forEach((sec) => {
        gsap.from(sec, {
          y: 44,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 84%',
            once: true,
          },
        });
      });

      gsap.to('.parallax-bg', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.parallax-wrap',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await apiRequest('/newsletter', { method: 'POST', auth: false, body: { email } });
      toast('Welcome to the Casa Delights Inner Circle!');
      setEmail('');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="overflow-x-hidden">
      {/* 1. CINEMATIC HERO WITH 3D COOKIE */}
      <section className="relative bg-chocolate-deep text-cream overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/images/hero-cookies.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-chocolate-deep via-chocolate/90 to-coffee/75" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-gold/40 bg-coffee/60 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-gold-light">
              <i className="fa-solid fa-award text-gold" />
              Small-Batch Luxury Patisserie
            </div>
            <h1 className="hero-stagger mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Crafted in Small Batches.{' '}
              <span className="italic text-gold">Baked to Melt.</span>
            </h1>
            <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
              Thick, velvety, 100% eggless cookies slow-fermented for 48 hours with cultured browned butter, 70% Belgian dark chocolate, and Maldon sea salt.
            </p>
            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
              <Link href="/shop" className="btn-gold px-8 py-3.5 text-sm">
                Shop Signature Collection
                <i className="fa-solid fa-arrow-right text-xs" />
              </Link>
              <Link href="/shop?category=gift-boxes" className="btn-outline-gold px-7 py-3.5 text-sm">
                Explore Gift Boxes
              </Link>
            </div>

            <div className="hero-stagger mt-10 grid grid-cols-3 gap-6 border-t border-gold/20 pt-6 max-w-md">
              {[
                ['48 hrs', 'Cold Fermentation'],
                ['100%', 'Eggless & Pure'],
                ['4.9 ★', 'Verified Reviews'],
              ].map(([value, label]) => (
                <div key={label}>
                  <div className="font-display text-xl font-bold text-gold">{value}</div>
                  <div className="text-[11px] uppercase tracking-wider text-cream/65">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <Cookie3DScene />
            <p className="text-center text-[11px] uppercase tracking-[0.25em] text-gold-light/65 -mt-4">
              Signature 70% Belgian Choco Chunk · 3D Craft Preview
            </p>
          </div>
        </div>
      </section>

      {/* 2. TRUST MARQUEE */}
      <section className="border-b border-chocolate/10 bg-cream-soft py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-around gap-6 px-4 text-xs font-semibold uppercase tracking-widest text-chocolate/75">
          <span className="flex items-center gap-2"><i className="fa-solid fa-fire-burner text-gold" /> Baked Fresh Daily</span>
          <span className="flex items-center gap-2"><i className="fa-solid fa-leaf text-gold" /> Zero Preservatives</span>
          <span className="flex items-center gap-2"><i className="fa-solid fa-gift text-gold" /> Luxury Keepsake Boxes</span>
          <span className="flex items-center gap-2"><i className="fa-solid fa-truck-fast text-gold" /> Pan-India Express</span>
        </div>
      </section>

      {/* 3. CATEGORIES */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Curated Collections</span>
          <h2 className="mt-2 font-display text-3xl font-bold text-chocolate sm:text-4xl">
            Indulgence by Category
          </h2>
          <div className="gold-divider mt-4" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-chocolate-deep shadow-luxury"
            >
              <img
                src={cat.imageUrl || '/images/choco-chunk.jpg'}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep via-chocolate-deep/35 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-cream">
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  {cat._count?.products ?? 0} Creations
                </p>
                <h3 className="mt-1 font-display text-xl font-bold">{cat.name}</h3>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-light group-hover:translate-x-1 transition-transform">
                  Explore <i className="fa-solid fa-arrow-right text-[10px]" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. BESTSELLING PRODUCTS */}
      <section className="reveal-section bg-cream-dark/45 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Most Adored</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-chocolate sm:text-4xl">
                Our Bestselling Delights
              </h2>
            </div>
            <Link href="/shop" className="btn-chocolate text-xs px-6 py-2.5 self-start sm:self-auto">
              View All Treats <i className="fa-solid fa-arrow-right text-[10px]" />
            </Link>
          </div>

          {loadingBestsellers ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-96 rounded-2xl bg-cream-soft animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestsellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. LUXURY GIFT BOX PROMO WITH PARALLAX */}
      <section className="parallax-wrap reveal-section relative overflow-hidden bg-chocolate text-cream">
        <div
          className="parallax-bg absolute inset-0 -top-10 h-[120%] bg-cover bg-center opacity-30"
          style={{ backgroundImage: "url('/images/gift-box.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-chocolate-deep via-chocolate/85 to-transparent" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-block rounded-full border border-gold/50 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              The Art of Gifting
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">
              The Heritage <span className="italic text-gold">Gift Box</span> Collection
            </h2>
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              Presented in deep espresso rigid boxes embossed with antique gold foil and tied with satin ribbon. Personalize your note for weddings, anniversaries, Diwali, and executive gifting.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/shop?category=gift-boxes" className="btn-gold">
                Shop Gift Boxes
              </Link>
              <Link href="/contact" className="btn-outline-gold">
                Corporate Enquiries
              </Link>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="overflow-hidden rounded-3xl border border-gold/40 shadow-luxury">
              <img src="/images/gift-box.jpg" alt="Heritage luxury gift box" className="w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. BRAND STORY */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            <img src="/images/salted-caramel.jpg" alt="Salted caramel craft" className="rounded-2xl shadow-luxury aspect-[4/5] object-cover" />
            <img src="/images/pistachio-cookie.jpg" alt="Pistachio cookie craft" className="rounded-2xl shadow-luxury aspect-[4/5] object-cover mt-8" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Our Philosophy</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-chocolate sm:text-4xl">
              Slow-Fermented. Hand-Scooped. Unforgettable.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-chocolate/80 sm:text-base">
              Born in our Pali Hill family kitchen, CASA DELIGHTS rejects shortcuts. We brown our butter until it smells of toasted hazelnuts, rest every dough batch for 48 hours to deepen caramel notes, and fold generous shards of single-origin couverture chocolate before baking to order.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-chocolate">
              {[
                '70% Single-Origin Belgian Dark Couverture Chocolate',
                '100% Eggless, Preservative-Free Small Batches',
                'Insulated Aroma-Seal Packaging for Pan-India Delivery',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/25 text-coffee">
                    <i className="fa-solid fa-check text-xs" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/about" className="btn-chocolate mt-8">
              Read Our Full Story
            </Link>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="reveal-section bg-cream-soft py-20 border-y border-chocolate/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Loved Across India</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-chocolate sm:text-4xl">
              Words from Our Connoisseurs
            </h2>
            <div className="gold-divider mt-4" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.slice(0, 4).map((rev) => (
              <div key={rev.id} className="luxury-card p-6 flex flex-col">
                <div className="flex text-gold text-xs gap-1 mb-3">
                  {[...Array(rev.rating)].map((_, i) => (
                    <i key={i} className="fa-solid fa-star" />
                  ))}
                </div>
                {rev.title && (
                  <h4 className="font-display font-semibold text-chocolate mb-1.5">{rev.title}</h4>
                )}
                <p className="text-sm leading-relaxed text-chocolate/75 flex-1">“{rev.comment}”</p>
                <div className="mt-4 pt-4 border-t border-chocolate/10 flex items-center justify-between text-xs">
                  <span className="font-semibold text-chocolate">{rev.customer?.user?.name || 'Verified Guest'}</span>
                  <span className="text-emerald-800 font-medium">
                    <i className="fa-solid fa-badge-check mr-1" />Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER */}
      <section className="reveal-section bg-coffee text-cream py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <i className="fa-solid fa-envelope-open-text text-3xl text-gold mb-4" />
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Join the Inner Circle</h2>
          <p className="mt-3 text-sm text-cream/80 sm:text-base">
            Receive early access to seasonal cookie drops, festive keepsake tins, and an exclusive 15% welcome treat.
          </p>
          <form onSubmit={handleNewsletter} className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full border border-gold/40 bg-chocolate-deep px-6 py-3.5 text-sm text-cream placeholder:text-cream/45 focus:border-gold focus:outline-none"
            />
            <button type="submit" disabled={submitting} className="btn-gold px-8 py-3.5">
              {submitting ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
