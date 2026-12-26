import { ArrowRight, Check, Download, KeyRound } from 'lucide-react';

interface PricingSectionProps {
  onBuyClick: () => void;
  onTrialPageClick: () => void;
  onLookupClick: () => void;
}

const INCLUDED_FEATURES = [
  'Integração com maquininha direto no fluxo de venda',
  'Frente de caixa (PDV) com leitor de barras e atalhos F1–F6',
  'Comandas / vendas salvas e múltiplos pagamentos por venda',
  'Fechamento de caixa auditável por forma de pagamento',
  'Financeiro completo com contas a pagar/receber e DRE',
  'Controle de estoque, alertas de reposição e relatórios de CMV',
  'Bot WhatsApp integrado com rotação diária e atraso anti-ban',
  'Acesso em rede local Wi-Fi via QR Code sem custo por terminal',
];

export function PricingSection({
  onBuyClick,
  onTrialPageClick,
  onLookupClick,
}: PricingSectionProps) {
  return (
    <section id="preco" className="py-16 lg:py-24 bg-white border-y border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#4338CA]">
            Mega promoção · Menos que 1 mês de sistemas rivais
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
            De R$ 129,90 por R$ 49,99 — seu sistema para sempre
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Por menos do que você pagaria em um único mês de aluguel, você leva frente de caixa com
            maquininha integrada, estoque, financeiro DRE e bot WhatsApp sem mensalidade.
          </p>
        </div>

        <div className="mt-10 grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Free Trial card */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">Teste grátis</h3>
              <p className="mt-1 text-sm text-slate-600">
                Para comprovar a agilidade no seu balcão antes de pagar.
              </p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-4xl font-semibold text-[#0B1120]">
                  R$ 0
                </span>
                <span className="text-sm text-slate-500">por 15 dias corridos</span>
              </div>

              <div className="mt-7 pt-6 border-t border-slate-200 space-y-3">
                {[
                  'Download direto, sem chave e sem cadastro',
                  'Não exige cartão de crédito',
                  'Todos os módulos liberados por 15 dias',
                  'Ative a promoção de R$ 49,99 quando quiser',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check className="w-4 h-4 mt-0.5 text-slate-500 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onTrialPageClick}
              className="mt-8 w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-[#0B1120] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Baixar teste grátis</span>
            </button>
          </div>

          {/* Lifetime License card */}
          <div
            className="lg:col-span-7 rounded-2xl bg-[#070B14] border border-slate-800 p-7 sm:p-9 text-white flex flex-col justify-between shadow-[0_24px_60px_-28px_rgba(7,11,20,0.65)]"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 60% 50% at 90% 10%, rgba(16, 185, 129, 0.16), transparent 65%), radial-gradient(ellipse 55% 45% at 15% 100%, rgba(79, 70, 229, 0.22), transparent 70%)',
            }}
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-bold tracking-wide">Licença Vitalícia</h3>
                <span className="text-xs font-medium text-emerald-300">
                  62% OFF · Economize R$ 79,91 · Pagamento único
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <span className="font-mono tabular-nums text-xl text-slate-400 line-through">
                  De R$ 129,90
                </span>
                <span className="font-mono tabular-nums text-5xl font-semibold text-white">
                  R$ 49,99
                </span>
                <span className="text-sm text-emerald-300 font-medium">
                  por tempo promocional
                </span>
              </div>

              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                O preço de um lanche para eliminar mensalidades da sua loja. Pague com segurança
                via Mercado Pago (Pix com liberação imediata ou cartão/boleto no Checkout Pro).
              </p>

              <div className="mt-7 pt-6 border-t border-slate-800 grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {INCLUDED_FEATURES.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onBuyClick}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Garantir promoção — R$ 49,99</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onLookupClick}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <KeyRound className="w-4 h-4" />
                <span>Recuperar licença</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3-step release strip adjacent to conversion block */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-mono tabular-nums text-[#4338CA]">Passo 01</p>
            <h4 className="mt-1 text-base font-bold text-[#0B1120]">
              Escolha Pix ou Cartão no Mercado Pago
            </h4>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Preencha seu e-mail e nome da loja para gerar o QR Code Pix ou seguir ao Checkout Pro do Mercado Pago.
            </p>
          </div>
          <div>
            <p className="text-xs font-mono tabular-nums text-[#4338CA]">Passo 02</p>
            <h4 className="mt-1 text-base font-bold text-[#0B1120]">
              Confirmação automática do pagamento
            </h4>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Nosso servidor valida o pagamento diretamente com o Mercado Pago por webhook e consulta em tempo real.
            </p>
          </div>
          <div>
            <p className="text-xs font-mono tabular-nums text-[#4338CA]">Passo 03</p>
            <h4 className="mt-1 text-base font-bold text-[#0B1120]">
              Chave e instalador liberados na hora
            </h4>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Assim que aprovado, a tela libera sua chave vitalícia e o botão para baixar o instalador Windows imediatamente.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
