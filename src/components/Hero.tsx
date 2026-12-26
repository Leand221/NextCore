import { useState } from 'react';
import { ArrowRight, Download, Maximize2 } from 'lucide-react';
import { SCREENSHOTS } from '../data/productData';

interface HeroProps {
  onBuyClick: () => void;
  onTrialPageClick: () => void;
  onInspectImage: (src: string, alt: string, caption: string) => void;
}

const HERO_PREVIEWS = [
  {
    id: 'pdv',
    label: 'PDV',
    src: SCREENSHOTS.pdv,
    alt: 'Frente de caixa do NextCore PDV com produtos, filtros e carrinho lateral',
    caption: 'Frente de caixa ágil com leitor de barras, atalhos F1–F6 e múltiplos pagamentos.',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    src: SCREENSHOTS.dashboard,
    alt: 'Dashboard do NextCore PDV com faturamento, lucro estimado e evolução de 7 dias',
    caption: 'Visão instantânea de faturamento bruto, margem de lucro e saúde do estoque.',
  },
  {
    id: 'dre',
    label: 'DRE',
    src: SCREENSHOTS.dre,
    alt: 'Gestão financeira e DRE do NextCore PDV',
    caption: 'Contas a pagar, vencimentos e lucro líquido real calculado automaticamente.',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    src: SCREENSHOTS.whatsappQr,
    alt: 'Bot automático de WhatsApp integrado ao NextCore PDV',
    caption: 'Envio automático de promoções para seus grupos com rotação diária e anti-ban.',
  },
] as const;

export function Hero({ onBuyClick, onTrialPageClick, onInspectImage }: HeroProps) {
  const [previewId, setPreviewId] = useState<(typeof HERO_PREVIEWS)[number]['id']>('pdv');
  const active = HERO_PREVIEWS.find((p) => p.id === previewId) ?? HERO_PREVIEWS[0];

  return (
    <section
      id="topo"
      className="relative bg-[#070B14] text-white pt-10 pb-14 lg:pt-16 lg:pb-20 overflow-x-clip border-b border-white/10"
    >
      {/* Subtle architectural radial lighting and hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 55% at 72% 38%, rgba(79, 70, 229, 0.24), transparent 68%), radial-gradient(ellipse 40% 35% at 15% 20%, rgba(16, 185, 129, 0.08), transparent 65%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left copy column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-sm font-medium text-indigo-300 tracking-wide">
              Windows · Pagamento único · Sem mensalidade
            </p>

            <h1 className="text-[clamp(2.35rem,4.3vw,3.6rem)] leading-[1.06] font-extrabold tracking-tight text-white">
              O caixa da sua loja sem pagar aluguel todo mês
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-slate-300 max-w-xl">
              Frente de caixa ágil, estoque, financeiro DRE e bot WhatsApp no mesmo programa.
              Teste grátis por 15 dias ou compre vitalício por R$ 49,99.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={onBuyClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <span>Comprar — R$ 49,99</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onTrialPageClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-white/8 hover:bg-white/14 border border-white/20 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Teste grátis 15 dias</span>
              </button>
            </div>

            <p className="text-xs text-slate-400 tracking-wide">
              Teste sem chave e sem cadastro · Liberação imediata via Mercado Pago.
            </p>
          </div>

          {/* Right interactive software stage */}
          <div className="lg:col-span-7 space-y-3">
            {/* Switcher directly above the live desktop frame */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Trocar prévia do sistema"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10"
              >
                {HERO_PREVIEWS.map((item) => {
                  const selected = item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setPreviewId(item.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-white text-[#0B1120]'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <span className="hidden sm:inline text-xs text-slate-400">
                Telas reais · Clique para ampliar
              </span>
            </div>

            <div className="group relative rounded-2xl border border-white/15 bg-[#0F172A]/80 p-2 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.75)]">
              <button
                type="button"
                onClick={() => onInspectImage(active.src, active.alt, active.caption)}
                aria-label={`Ampliar tela ${active.label}`}
                className="block w-full text-left relative overflow-hidden rounded-xl bg-white cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <img
                  key={active.id}
                  src={active.src}
                  alt={active.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover animate-panel-in"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1120]/90 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Ampliar
                </span>
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {active.caption}
            </p>
          </div>
        </div>

        {/* Full-width 4-column unboxed spec strip */}
        <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-white">
              R$ 49,99
            </div>
            <div className="mt-1 text-sm text-slate-400">
              Licença vitalícia em pagamento único
            </div>
          </div>

          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-white">
              15 dias
            </div>
            <div className="mt-1 text-sm text-slate-400">
              Teste grátis sem cadastro nem chave
            </div>
          </div>

          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-white">
              Pix e cartão
            </div>
            <div className="mt-1 text-sm text-slate-400">
              Liberação automática via Mercado Pago
            </div>
          </div>

          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-white">
              Wi-Fi local
            </div>
            <div className="mt-1 text-sm text-slate-400">
              Celulares e caixas extras sem taxa
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
