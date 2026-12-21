import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'CASA DELIGHTS | Artisanal Homemade Cookies & Luxury Bakery',
  description:
    'Handcrafted 100% eggless gourmet cookies baked fresh in small batches with cultured browned butter and 70% Belgian dark chocolate.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-cream text-chocolate antialiased">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
