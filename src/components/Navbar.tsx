import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  darkTop?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onBuyClick: () => void;
}

export function Navbar({ darkTop = false, onNavigateHome, onBuyClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isDark = darkTop && !scrolled && !mobileOpen;

  const links = [
    { id: 'telas', label: 'Telas' },
    { id: 'recursos', label: 'Recursos' },
    { id: 'economia', label: 'Economia' },
    { id: 'preco', label: 'Preço' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
        isDark
          ? 'bg-[#070B14]/90 backdrop-blur-md border-white/10 text-white'
          : 'bg-white/95 backdrop-blur-md border-slate-200 text-[#0B1120]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className={`text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 transition-colors ${
            isDark ? 'text-white' : 'text-[#0B1120]'
          }`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          NextCore PDV
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Navegação principal"
          className={`hidden md:flex items-center gap-7 text-sm font-medium ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {links.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome(item.id);
              }}
              className={`underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 ${
                isDark ? 'hover:text-white' : 'hover:text-[#0B1120]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBuyClick}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
              isDark
                ? 'bg-[#4F46E5] hover:bg-[#4338CA] text-white'
                : 'bg-[#4338CA] hover:bg-[#3730A3] text-white'
            }`}
          >
            Comprar agora
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg transition-colors cursor-pointer ${
              isDark
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white text-[#0B1120] px-5 py-4 space-y-3">
          <nav className="flex flex-col space-y-2">
            {links.map((item) => (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigateHome(item.id);
                }}
                className="py-2 text-base font-medium text-slate-700 hover:text-[#0B1120]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBuyClick();
            }}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors cursor-pointer"
          >
            Comprar licença — R$ 98,90
          </button>
        </div>
      )}
    </header>
  );
}
