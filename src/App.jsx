import { useState, useEffect, useCallback } from 'react';
import { api } from './lib/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import BookingModal from './components/BookingModal';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ServicesPage from './pages/ServicesPage';
import TrackStatusPage from './pages/TrackStatusPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [page, setPage] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    if (['home', 'catalog', 'services', 'track', 'admin'].includes(hash)) return hash;
    if (/^\/admin\/?$/.test(window.location.pathname) || /(?:^|&)(?:invite_token|recovery_token)=/.test(hash)) return 'admin';
    return 'home';
  });
  const [settings, setSettings] = useState({});
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [counts, setCounts] = useState({ smartphones: 0, keypad: 0, accessories: 0, services: 0 });
  const [loading, setLoading] = useState(true);

  const [bookingConfig, setBookingConfig] = useState(null);
  const [trackInitialQuery, setTrackInitialQuery] = useState('');

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await api.getBootstrap();
      setSettings(data.settings || {});
      setFeaturedProducts(data.featuredProducts || []);
      setServices(data.services || []);
      setCounts(data.counts || { smartphones: 0, keypad: 0, accessories: 0, services: 0 });
    } catch (err) {
      console.error('Bootstrap failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const navigate = (targetPage) => {
    setPage(targetPage);
    window.location.hash = targetPage;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTrackWithCode = (code) => {
    setTrackInitialQuery(code);
    navigate('track');
  };

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (['home', 'catalog', 'services', 'track', 'admin'].includes(hash)) {
        setPage(hash);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar
        settings={settings}
        currentPage={page}
        onNavigate={navigate}
        onOpenBooking={(cfg) => setBookingConfig(cfg)}
      />

      <main className="flex-1">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-600">
              Loading Shree Ram Mobile Shop...
            </p>
          </div>
        ) : (
          <>
            {page === 'home' && (
              <HomePage
                settings={settings}
                featuredProducts={featuredProducts}
                services={services}
                counts={counts}
                onNavigate={navigate}
                onOpenBooking={(cfg) => setBookingConfig(cfg)}
              />
            )}
            {page === 'catalog' && (
              <CatalogPage
                settings={settings}
                onOpenBooking={(cfg) => setBookingConfig(cfg)}
              />
            )}
            {page === 'services' && (
              <ServicesPage
                services={services}
                onOpenBooking={(cfg) => setBookingConfig(cfg)}
              />
            )}
            {page === 'track' && <TrackStatusPage initialQuery={trackInitialQuery} />}
            {page === 'admin' && <AdminPage onSettingsChanged={loadBootstrap} />}
          </>
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={navigate}
        onOpenBooking={(cfg) => setBookingConfig(cfg)}
      />

      <WhatsAppFloat settings={settings} />

      <BookingModal
        isOpen={Boolean(bookingConfig)}
        config={bookingConfig}
        settings={settings}
        onClose={() => setBookingConfig(null)}
        onNavigateTrack={navigateTrackWithCode}
      />
    </div>
  );
}
