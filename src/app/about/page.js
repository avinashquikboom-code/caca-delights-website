import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <span className="text-xs font-semibold uppercase tracking-[0.26em] text-coffee">Est. Pali Hill, Mumbai</span>
        <h1 className="mt-2 font-display text-4xl font-bold text-chocolate sm:text-5xl">Our Story & Craft</h1>
        <div className="gold-divider mx-auto mt-4" />
      </div>

      <div className="overflow-hidden rounded-3xl shadow-luxury mb-12">
        <img src="/images/hero-cookies.jpg" alt="Casa Delights kitchen" className="w-full max-h-[420px] object-cover" />
      </div>

      <div className="grid gap-10 md:grid-cols-2 text-chocolate/80 leading-relaxed text-sm sm:text-base">
        <p>
          <strong className="text-chocolate">CASA DELIGHTS</strong> began with a single obsession: crafting an eggless cookie so rich, deeply caramelized, and balanced that it rivaled the finest European patisseries.
        </p>
        <p>
          Every batch starts with slowly browned cultured butter, Madagascar vanilla bean paste, and generous hand-chopped puddles of 70% single-origin Belgian couverture. We rest our dough for 48 hours before baking to order and sealing inside our signature espresso-and-gold keepsake boxes.
        </p>
      </div>

      <div className="mt-14 text-center">
        <Link href="/shop" className="btn-gold px-8 py-3.5">Explore the Collection</Link>
      </div>
    </div>
  );
}
