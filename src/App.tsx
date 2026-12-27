import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ScreensShowcase } from './components/ScreensShowcase';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { SavingsCalculator } from './components/SavingsCalculator';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { TrialDownloadPage } from './components/TrialDownloadPage';
import { CheckoutPage } from './components/CheckoutPage';
import { AdminLeadsPage } from './components/AdminLeadsPage';
import { LeadCaptureModal } from './components/LeadCaptureModal';
import { LicenseLookupModal } from './components/LicenseLookupModal';
import { LightboxModal } from './components/LightboxModal';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import type { ConfigStatus, LeadIntent } from './types';

type RoutePath = '/' | '/teste' | '/comprar' | '/admin';

function readCurrentRoute(): { route: RoutePath; orderId: string | null } {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const rawOrder = params.get('order_id');
  const orderId = rawOrder && /^NC-[A-Z0-9]{6,16}$/i.test(rawOrder) ? rawOrder.toUpperCase() : null;

  if (path === '/admin') return { route: '/admin', orderId: null };
  if (path === '/teste') return { route: '/teste', orderId: null };
  if (path === '/comprar' || orderId) return { route: '/comprar', orderId };
  return { route: '/', orderId: null };
}

export default function App() {
  const [config, setConfig] = useState<ConfigStatus>({
    mercadoPagoConfigured: false,
    hasBinaryInstaller: false,
    priceBrl: 49.99,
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

  // Quick lead capture (name + phone) before buy or free trial download
  const [leadModal, setLeadModal] = useState<{ open: boolean; intent: LeadIntent }>({
    open: false,
    intent: 'trial',
  });
  const [leadContact, setLeadContact] = useState<{ name: string; phone: string }>({
    name: '',
    phone: '',
  });
  const [trialUnlocked, setTrialUnlocked] = useState(false);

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

  const requestBuyFlow = useCallback(() => {
    setLeadModal({ open: true, intent: 'buy' });
  }, []);

  const requestTrialFlow = useCallback(() => {
    if (trialUnlocked) {
      navigateTo('/teste');
      return;
    }
    setLeadModal({ open: true, intent: 'trial' });
  }, [trialUnlocked, navigateTo]);

  const handleLeadSuccess = useCallback(
    (lead: { name: string; phone: string; intent: LeadIntent }) => {
      setLeadContact({ name: lead.name, phone: lead.phone });
      setLeadModal((prev) => ({ ...prev, open: false }));
      if (lead.intent === 'trial') {
        setTrialUnlocked(true);
        navigateTo('/teste');
      } else {
        navigateTo('/comprar', null);
      }
    },
    [navigateTo]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        darkTop={route === '/'}
        onNavigateHome={navigateHome}
        onBuyClick={requestBuyFlow}
      />

      <main className="flex-1">
        {route === '/admin' && (
          <AdminLeadsPage onBackHome={() => navigateHome()} />
        )}

        {route === '/teste' && (
          <TrialDownloadPage
            hasBinaryInstaller={config.hasBinaryInstaller}
            downloadUnlocked={trialUnlocked}
            onRequestDownloadGate={() => setLeadModal({ open: true, intent: 'trial' })}
            onBackHome={() => navigateHome()}
            onGoToBuy={requestBuyFlow}
          />
        )}

        {route === '/comprar' && (
          <CheckoutPage
            initialOrderId={checkoutOrderId}
            initialName={leadContact.name}
            initialPhone={leadContact.phone}
            onBackHome={() => navigateHome()}
            onGoToTrial={requestTrialFlow}
          />
        )}

        {route === '/' && (
          <>
            <Hero
              onBuyClick={requestBuyFlow}
              onTrialPageClick={requestTrialFlow}
              onInspectImage={(src, alt, caption) => setLightboxImage({ src, alt, caption })}
            />

            <ScreensShowcase
              onInspectImage={(src, alt, caption) => setLightboxImage({ src, alt, caption })}
            />

            <CapabilitiesBento onBuyClick={requestBuyFlow} />

            <SavingsCalculator onBuyClick={requestBuyFlow} />

            <TestimonialsSection onTrialPageClick={requestTrialFlow} />

            <PricingSection
              onBuyClick={requestBuyFlow}
              onTrialPageClick={requestTrialFlow}
              onLookupClick={() => setLookupOpen(true)}
            />

            <FaqSection />
          </>
        )}
      </main>

      <Footer
        supportEmail={config.supportEmail}
        onNavigateHome={navigateHome}
        onBuyClick={requestBuyFlow}
        onTrialPageClick={requestTrialFlow}
        onLookupClick={() => setLookupOpen(true)}
        onAdminClick={() => navigateTo('/admin')}
      />

      <LeadCaptureModal
        open={leadModal.open}
        intent={leadModal.intent}
        initialName={leadContact.name}
        initialPhone={leadContact.phone}
        onClose={() => setLeadModal((prev) => ({ ...prev, open: false }))}
        onSuccess={handleLeadSuccess}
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

      {route !== '/admin' && (
        <WhatsAppFloatingButton
          context={route === '/teste' ? 'trial' : route === '/comprar' ? 'buy' : 'home'}
        />
      )}
    </div>
  );
}
