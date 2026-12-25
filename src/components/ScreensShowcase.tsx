import { useState } from 'react';
import { Check, Maximize2 } from 'lucide-react';
import { PRODUCT_SCREENS } from '../data/productData';

interface ScreensShowcaseProps {
  onInspectImage: (src: string, alt: string, caption: string) => void;
}

export function ScreensShowcase({ onInspectImage }: ScreensShowcaseProps) {
  const [activeId, setActiveId] = useState(PRODUCT_SCREENS[0].id);
  const current = PRODUCT_SCREENS.find((s) => s.id === activeId) ?? PRODUCT_SCREENS[0];

  return (
    <section id="telas" className="py-16 lg:py-24 bg-white border-y border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#4338CA]">Telas reais do NextCore PDV</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
            Veja cada módulo antes de instalar na sua loja
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            As capturas abaixo são da versão real em operação. Navegue pelas abas para conferir
            o caixa, os relatórios, o financeiro DRE, o bot de WhatsApp e o acesso em rede local.
          </p>
        </div>

        {/* Interactive segmented tab strip */}
        <div
          role="tablist"
          aria-label="Módulos do sistema"
          className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2 -mx-1 px-1"
        >
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            {PRODUCT_SCREENS.map((screen) => {
              const isActive = screen.id === current.id;
              return (
                <button
                  key={screen.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveId(screen.id)}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] ${
                    isActive
                      ? 'bg-[#0B1120] text-white'
                      : 'text-slate-600 hover:text-[#0B1120] hover:bg-white/70'
                  }`}
                >
                  {screen.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active module panel */}
        <div
          role="tabpanel"
          className="mt-8 grid lg:grid-cols-12 gap-8 lg:gap-10 items-start"
        >
          <div className="lg:col-span-8 space-y-5">
            <div className="group relative rounded-2xl border border-slate-200 bg-slate-50 p-2">
              <button
                type="button"
                onClick={() =>
                  onInspectImage(current.image, current.alt, `${current.tabLabel} — ${current.title}`)
                }
                aria-label={`Ampliar tela ${current.tabLabel}`}
                className="block w-full relative overflow-hidden rounded-xl cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
              >
                <img
                  src={current.image}
                  alt={current.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1120]/85 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Ampliar
                </span>
              </button>
            </div>

            {current.secondaryImage && (
              <div className="grid sm:grid-cols-12 gap-5 items-center pt-2">
                <div className="sm:col-span-7">
                  <div className="group relative rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectImage(
                          current.secondaryImage!,
                          current.secondaryAlt || current.tabLabel,
                          current.secondaryCaption || current.title
                        )
                      }
                      aria-label="Ampliar tela complementar"
                      className="block w-full relative overflow-hidden rounded-lg cursor-zoom-in"
                    >
                      <img
                        src={current.secondaryImage}
                        alt={current.secondaryAlt || current.tabLabel}
                        referrerPolicy="no-referrer"
                        className="w-full h-auto block object-cover"
                      />
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-5">
                  <p className="text-xs font-semibold text-slate-500">Tela complementar</p>
                  <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                    {current.secondaryCaption}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div>
              <h3 className="text-2xl font-bold tracking-tight text-[#0B1120] leading-snug">
                {current.title}
              </h3>
              <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
                {current.subtitle}
              </p>
            </div>

            <div className="pt-5 border-t border-slate-200 space-y-3.5">
              {current.highlights.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#4338CA]/10 text-[#4338CA]">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-sm text-slate-700 leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
