import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ScreensShowcase } from './components/ScreensShowcase';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { SavingsCalculator } from './components/SavingsCalculator';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { TrialDownloadPage } from './components/TrialDownloadPage';
import { CheckoutPage } from './components/CheckoutPage';
import { LicenseLookupModal } from './components/LicenseLookupModal';
import { LightboxModal } from './components/LightboxModal';
import type { ConfigStatus } from './types';

type RoutePath = '/' | '/teste' | '/comprar';

function readCurrentRoute(): { route: RoutePath; orderId: string | null } {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const rawOrder = params.get('order_id');
  const orderId = rawOrder && /^NC-[A-Z0-9]{6,16}$/i.test(rawOrder) ? rawOrder.toUpperCase() : null;

  if (path === '/teste') return { route: '/teste', orderId: null };
  if (path === '/comprar' || orderId) return { route: '/comprar', orderId };
  return { route: '/', orderId: null };
}

export default function App() {
  const [config, setConfig] = useState<ConfigStatus>({
    mercadoPagoConfigured: false,
    hasBinaryInstaller: false,
    priceBrl: 98.9,
    trialDays: 15,
    supportEmail: 'suporte@nextcoresistemas.com.br',
  });

  const initial = readCurrentRoute();
  const [route, setRoute] = useState<RoutePath>(initial.route);
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(initial.orderId);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/config/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ConfigStatus | null) => {
        if (data) setConfig(data);
      })
      .catch(() => {
        // Keep safe default state
      });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = readCurrentRoute();
      setRoute(next.route);
      setCheckoutOrderId(next.orderId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((nextRoute: RoutePath, orderId: string | null = null) => {
    setLookupOpen(false);
    setRoute(nextRoute);
    setCheckoutOrderId(orderId);
    const url =
      nextRoute === '/comprar' && orderId
        ? `/comprar?order_id=${encodeURIComponent(orderId)}`
        : nextRoute;
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState({}, '', url);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateHome = useCallback((sectionId?: string) => {
    setLookupOpen(false);
    if (route !== '/') {
      setRoute('/');
      setCheckoutOrderId(null);
      window.history.pushState({}, '', sectionId ? `/#${sectionId}` : '/');
      if (sectionId) {
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [route]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        darkTop={route === '/'}
        onNavigateHome={navigateHome}
        onBuyClick={() => navigateTo('/comprar', null)}
      />

      <main className="flex-1">
        {route === '/teste' && (
          <TrialDownloadPage
            hasBinaryInstaller={config.hasBinaryInstaller}
            onBackHome={() => navigateHome()}
            onGoToBuy={() => navigateTo('/comprar', null)}
          />
        )}

        {route === '/comprar' && (
          <CheckoutPage
            mercadoPagoConfigured={config.mercadoPagoConfigured}
            initialOrderId={checkoutOrderId}
            onBackHome={() => navigateHome()}
            onGoToTrial={() => navigateTo('/teste')}
          />
        )}

        {route === '/' && (
          <>
            <Hero
              onBuyClick={() => navigateTo('/comprar', null)}
              onTrialPageClick={() => navigateTo('/teste')}
              onInspectImage={(src, alt, caption) => setLightboxImage({ src, alt, caption })}
            />

            <ScreensShowcase
              onInspectImage={(src, alt, caption) => setLightboxImage({ src, alt, caption })}
            />

            <CapabilitiesBento />

            <SavingsCalculator onBuyClick={() => navigateTo('/comprar', null)} />

            <PricingSection
              mercadoPagoConfigured={config.mercadoPagoConfigured}
              onBuyClick={() => navigateTo('/comprar', null)}
              onTrialPageClick={() => navigateTo('/teste')}
              onLookupClick={() => setLookupOpen(true)}
            />

            <FaqSection />
          </>
        )}
      </main>

      <Footer
        supportEmail={config.supportEmail}
        onNavigateHome={navigateHome}
        onBuyClick={() => navigateTo('/comprar', null)}
        onTrialPageClick={() => navigateTo('/teste')}
        onLookupClick={() => setLookupOpen(true)}
      />

      <LicenseLookupModal
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onOpenOrderCheckout={(orderId) => navigateTo('/comprar', orderId)}
      />

      <LightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
