import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-chocolate-deep text-cream border-t border-gold/25">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold bg-coffee text-gold">
                <i className="fa-solid fa-cookie-bite" />
              </div>
              <div>
                <div className="font-display text-lg font-bold tracking-[0.14em]">CASA DELIGHTS</div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-gold-light">Artisanal Bakery</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-cream/70">
              Handcrafted 100% eggless gourmet cookies baked fresh in small batches with cultured browned butter and 70% Belgian couverture chocolate.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {['instagram', 'facebook-f', 'whatsapp', 'pinterest-p'].map((icon) => (
                <a
                  key={icon}
                  href="#"
                  aria-label={icon}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-chocolate-deep transition"
                >
                  <i className={`fa-brands fa-${icon} text-sm`} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-display text-base font-semibold text-gold mb-4">Collections</h4>
            <ul className="space-y-2.5 text-sm text-cream/75">
              <li><Link href="/shop?category=signature-cookies" className="hover:text-gold transition">Signature Cookies</Link></li>
              <li><Link href="/shop?category=stuffed-delights" className="hover:text-gold transition">Stuffed Delights</Link></li>
              <li><Link href="/shop?category=gift-boxes" className="hover:text-gold transition">Luxury Gift Boxes</Link></li>
              <li><Link href="/shop?category=brownies-bars" className="hover:text-gold transition">Brownies & Bars</Link></li>
              <li><Link href="/shop?bestseller=true" className="hover:text-gold transition">Bestsellers</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-display text-base font-semibold text-gold mb-4">Concierge</h4>
            <ul className="space-y-2.5 text-sm text-cream/75">
              <li><Link href="/track-order" className="hover:text-gold transition">Track Your Order</Link></li>
              <li><Link href="/account" className="hover:text-gold transition">My Account & Orders</Link></li>
              <li><Link href="/about" className="hover:text-gold transition">Our Story & Craft</Link></li>
              <li><Link href="/contact" className="hover:text-gold transition">Corporate Gifting & Contact</Link></li>
            </ul>
          </div>

          {/* Bakery Contact */}
          <div>
            <h4 className="font-display text-base font-semibold text-gold mb-4">Visit Our Kitchen</h4>
            <ul className="space-y-3 text-sm text-cream/75">
              <li className="flex gap-2.5">
                <i className="fa-solid fa-location-dot text-gold mt-1" />
                <span>Pali Hill Atelier, Bandra West, Mumbai 400050</span>
              </li>
              <li className="flex gap-2.5">
                <i className="fa-solid fa-envelope text-gold mt-1" />
                <span>concierge@casadelights.in</span>
              </li>
              <li className="flex gap-2.5">
                <i className="fa-solid fa-phone text-gold mt-1" />
                <span>+91 22 4890 2211</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-2 text-xs text-cream/60">
              <i className="fa-solid fa-shield-halved text-gold" />
              <span>Secured by Razorpay · Shiprocket Express</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-6 text-xs text-cream/55 sm:flex-row">
          <p>© {new Date().getFullYear()} CASA DELIGHTS. All rights reserved.</p>
          <p>100% Eggless · Small-Batch Fresh · No Preservatives</p>
        </div>
      </div>
    </footer>
  );
}
