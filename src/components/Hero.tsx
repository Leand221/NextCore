import { ArrowRight, Download, Maximize2 } from 'lucide-react';
import { SCREENSHOTS } from '../data/productData';

interface HeroProps {
  onBuyClick: () => void;
  onTrialPageClick: () => void;
  onInspectImage: (src: string, alt: string, caption: string) => void;
}

export function Hero({ onBuyClick, onTrialPageClick, onInspectImage }: HeroProps) {
  return (
    <section id="topo" className="relative pt-10 pb-14 lg:pt-16 lg:pb-20 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left copy column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-sm font-medium text-[#4338CA]">
              Windows · Pagamento único · Sem mensalidade
            </p>

            <h1 className="text-[clamp(2.25rem,4vw,3.35rem)] leading-[1.08] font-extrabold tracking-tight text-[#0B1120]">
              PDV completo para vender rápido e sem mensalidade
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-slate-600 max-w-xl">
              Caixa ágil, estoque, financeiro DRE e bot WhatsApp no mesmo programa. Baixe o
              teste grátis por 15 dias direto ou compre vitalício por R$ 98,90.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onBuyClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
              >
                <span>Comprar — R$ 98,90</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onTrialPageClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#0B1120] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Teste grátis 15 dias</span>
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Teste sem chave e sem cadastro · Compra vitalícia liberada via Mercado Pago.
            </p>
          </div>

          {/* Right real product screenshot */}
          <div className="lg:col-span-7">
            <div className="group relative rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_20px_50px_-24px_rgba(11,17,32,0.28)]">
              <button
                type="button"
                onClick={() =>
                  onInspectImage(
                    SCREENSHOTS.pdv,
                    'Tela principal de venda do NextCore PDV',
                    'NextCore PDV — Frente de caixa com leitor de código de barras, atalhos F1–F6 e controle de estoque.'
                  )
                }
                aria-label="Ampliar imagem do PDV"
                className="block w-full text-left relative overflow-hidden rounded-xl cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
              >
                <img
                  src={SCREENSHOTS.pdv}
                  alt="Tela principal de venda do NextCore PDV com produtos, carrinho e atalhos de teclado"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover transition-transform duration-300 group-hover:scale-[1.01]"
                />
                <span className="sr-only">Clique para ampliar a tela do PDV</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1120]/85 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Ampliar tela
                </span>
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500 text-right">
              Tela real do sistema · Clique na imagem para ver em tela cheia
            </p>
          </div>
        </div>

        {/* Full-width 4-column unboxed spec strip */}
        <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1120]">
              R$ 98,90
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Licença vitalícia em pagamento único
            </div>
          </div>

          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1120]">
              15 dias
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Teste grátis com todos os recursos
            </div>
          </div>

          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1120]">
              Pix e cartão
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Checkout seguro via Mercado Pago
            </div>
          </div>

          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1120]">
              Wi-Fi local
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Conecte celulares e caixas extras
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
