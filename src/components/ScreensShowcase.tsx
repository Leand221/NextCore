import { useState, useEffect } from 'react';
import { Check, Maximize2 } from 'lucide-react';
import { PRODUCT_SCREENS } from '../data/productData';

interface ScreensShowcaseProps {
  onInspectImage: (src: string, alt: string, caption: string) => void;
}

export function ScreensShowcase({ onInspectImage }: ScreensShowcaseProps) {
  const [activeId, setActiveId] = useState(PRODUCT_SCREENS[0].id);
  const [showSecondary, setShowSecondary] = useState(false);

  const currentIndex = PRODUCT_SCREENS.findIndex((s) => s.id === activeId);
  const current = PRODUCT_SCREENS[currentIndex >= 0 ? currentIndex : 0];

  useEffect(() => {
    setShowSecondary(false);
  }, [activeId]);

  const activeImgSrc =
    showSecondary && current.secondaryImage ? current.secondaryImage : current.image;
  const activeImgAlt =
    showSecondary && current.secondaryAlt ? current.secondaryAlt : current.alt;
  const activeCaption =
    showSecondary && current.secondaryCaption
      ? current.secondaryCaption
      : `${current.tabLabel} — ${current.title}`;

  return (
    <section id="telas" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4338CA]">Galeria interativa</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
              Explore as 12 telas reais do NextCore PDV
            </h2>
          </div>
          <p className="text-sm text-slate-500 max-w-sm lg:text-right leading-relaxed">
            Clique em qualquer módulo ao lado para inspecionar o fluxo de venda, fechamento,
            financeiro, relatórios, bot de WhatsApp e acesso Wi-Fi.
          </p>
        </div>

        {/* Mobile horizontal tabs */}
        <div
          role="tablist"
          aria-label="Módulos do sistema"
          className="mt-8 flex lg:hidden items-center gap-1.5 overflow-x-auto pb-2"
        >
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            {PRODUCT_SCREENS.map((screen) => {
              const isActive = screen.id === current.id;
              return (
                <button
                  key={screen.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveId(screen.id)}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1120] text-white'
                      : 'text-slate-600 hover:text-[#0B1120]'
                  }`}
                >
                  {screen.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 lg:mt-12 grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop numbered vertical selector */}
          <div
            role="tablist"
            aria-label="Módulos do sistema"
            className="hidden lg:flex lg:col-span-3 flex-col border-t border-slate-200 divide-y divide-slate-200"
          >
            {PRODUCT_SCREENS.map((screen, idx) => {
              const isActive = screen.id === current.id;
              return (
                <button
                  key={screen.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveId(screen.id)}
                  className={`py-4 px-3 text-left flex items-baseline gap-3 transition-colors cursor-pointer rounded-none ${
                    isActive
                      ? 'bg-[#0B1120] text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B1120]'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums text-xs ${
                      isActive ? 'text-indigo-300' : 'text-slate-400'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {screen.tabLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right studio viewport + details */}
          <div role="tabpanel" className="lg:col-span-9 space-y-6">
            <div className="group relative rounded-2xl bg-[#0B1120] p-2.5 sm:p-3 border border-slate-800 shadow-[0_24px_60px_-30px_rgba(11,17,32,0.5)]">
              <button
                type="button"
                onClick={() => onInspectImage(activeImgSrc, activeImgAlt, activeCaption)}
                aria-label={`Ampliar tela ${current.tabLabel}`}
                className="block w-full relative overflow-hidden rounded-xl bg-white cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <img
                  key={activeImgSrc}
                  src={activeImgSrc}
                  alt={activeImgAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover animate-panel-in"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1120]/90 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Ver em tela cheia
                </span>
              </button>

              {current.secondaryImage && (
                <div className="mt-3 px-1 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowSecondary(false)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        !showSecondary
                          ? 'bg-white text-[#0B1120]'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      Tela principal
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSecondary(true)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        showSecondary
                          ? 'bg-white text-[#0B1120]'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      Tela complementar
                    </button>
                  </div>
                  <p className="text-xs text-slate-300">
                    {showSecondary ? current.secondaryCaption : 'Alternar visualização do módulo'}
                  </p>
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-12 gap-6 pt-2 items-start">
              <div className="md:col-span-5">
                <h3 className="text-2xl font-bold tracking-tight text-[#0B1120] leading-snug">
                  {current.title}
                </h3>
                <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
                  {current.subtitle}
                </p>
              </div>

              <div className="md:col-span-7 grid sm:grid-cols-2 gap-3.5">
                {current.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
                  >
                    <Check className="w-4 h-4 mt-0.5 text-[#4338CA] shrink-0" />
                    <span className="text-sm text-slate-700 leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
