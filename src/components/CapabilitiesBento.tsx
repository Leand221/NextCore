import { ArrowRight, Check, CreditCard, ShieldCheck, X } from 'lucide-react';
import { PdvShortcutDemo } from './PdvShortcutDemo';

interface CapabilitiesBentoProps {
  onBuyClick: () => void;
}

const VALUE_COMPARISON = [
  {
    topic: 'Cobrança no cartão e Pix',
    without: 'Digitar valor manualmente na maquininha e arriscar erro no troco ou no caixa',
    withNextCore: 'Integração com maquininha no fluxo da venda e registro exato por forma de pagamento',
  },
  {
    topic: 'Custo anual do sistema',
    without: 'Mensalidades de R$ 89 a R$ 199 todo mês (R$ 1.068 a R$ 2.388 por ano)',
    withNextCore: 'Pagamento único de R$ 49,99 na promoção (de R$ 129,90) — uso vitalício',
  },
  {
    topic: 'Terminais e celulares extras',
    without: 'Taxa adicional por cada caixa, tablet ou operador conectado',
    withNextCore: 'Rede Wi-Fi local via QR Code sem nenhum custo extra por aparelho',
  },
  {
    topic: 'Divulgação em grupos WhatsApp',
    without: 'Pagar bot ou disparador separado todo mês',
    withNextCore: 'Bot WhatsApp automático já incluso com rotação diária e proteção anti-ban',
  },
];

export function CapabilitiesBento({ onBuyClick }: CapabilitiesBentoProps) {
  return (
    <section id="recursos" className="py-16 lg:py-24 bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#4338CA]">
              Muito mais sistema pelo seu dinheiro
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
              Tudo o que uma loja precisa para vender sem travar — por R$ 49,99
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-sm lg:text-right leading-relaxed">
            Outros sistemas cobram mensalidade e extras por cada módulo. No NextCore PDV você
            leva o pacote completo em um único pagamento.
          </p>
        </div>

        {/* Highlight Banner: Integração com Maquininha */}
        <article className="rounded-2xl bg-[#070B14] border border-slate-800 p-7 sm:p-9 text-white grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 tracking-wide">
              <CreditCard className="w-4 h-4" />
              <span>Ponto forte do NextCore PDV</span>
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              Integração com maquininha para acabar com fila e erro no caixa
            </h3>
            <p className="text-[15px] text-slate-300 leading-relaxed max-w-2xl">
              Agilize cada venda no balcão conectando o fluxo do PDV direto à maquininha de
              cartão e Pix. Menos digitação manual, fechamento de turno exato e zero divergência
              entre o que passou no cartão e o que consta no sistema.
            </p>
            <div className="pt-2 grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                <span>Reduz erros de digitação na hora de cobrar no crédito, débito ou Pix</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                <span>Pagamento dividido na mesma venda (Dinheiro + Pix + Cartão)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                <span>Conferência separada por bandeira e forma no fechamento de caixa</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                <span>Atendimento mais rápido nos horários de pico do balcão</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#0F172A] border border-white/10 p-6 space-y-4">
            <p className="text-xs font-medium text-slate-400">Resumo de turno automático</p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <span className="text-slate-300">Dinheiro (gaveta)</span>
                <span className="font-mono tabular-nums font-semibold text-white">R$ 121,30</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <span className="text-slate-300">Pix (maquininha)</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-300">R$ 182,85</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <span className="text-slate-300">Débito (maquininha)</span>
                <span className="font-mono tabular-nums font-semibold text-indigo-300">R$ 247,00</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-300">Crédito (maquininha)</span>
                <span className="font-mono tabular-nums font-semibold text-indigo-300">R$ 319,50</span>
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Auditoria por operador
              </span>
              <span className="font-mono tabular-nums text-white font-semibold">R$ 870,65</span>
            </div>
          </div>
        </article>

        {/* Bento grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Interactive F1-F6 shortcut simulator + headline */}
          <article className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                01. Frente de caixa de alta velocidade
              </h3>
              <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">
                Leia produtos pelo código de barras, pesquise por nome e feche a venda com
                pagamento dividido (Dinheiro + Pix + Cartão) sem tirar a mão do teclado.
              </p>
            </div>
            <PdvShortcutDemo />
          </article>

          {/* Stacked right cards */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-5">
            <article className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-[#0B1120]">
                  02. Fechamento auditável
                </h3>
                <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">
                  Gaveta esperada calculada com abertura, suprimento e sangria. Todo item
                  cancelado fica registrado com motivo, valor e operador responsável.
                </p>
              </div>
              <p className="pt-3 border-t border-slate-100 text-xs text-slate-500">
                Dinheiro · Pix · Crédito · Débito
              </p>
            </article>

            <article className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-[#0B1120]">
                  03. Financeiro e DRE real
                </h3>
                <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">
                  Lance contas a pagar, fornecedores, vencimentos e entradas extras. O sistema
                  calcula o CMV e apresenta a margem líquida real do período automaticamente.
                </p>
              </div>
              <p className="pt-3 border-t border-slate-100 text-xs text-slate-500">
                Contas vencidas · Categorias · Margem líquida
              </p>
            </article>
          </div>

          {/* 04 - WhatsApp Bot */}
          <article className="lg:col-span-7 rounded-2xl bg-[#0B1120] border border-slate-800 p-7 sm:p-8 text-white flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold tracking-wide">
                04. Bot automático para grupos do WhatsApp
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-300 leading-relaxed">
                Divulgue ofertas do dia direto nos grupos da sua cidade sem pagar ferramentas
                externas. Conecte via QR Code, programe horários e dias da semana e use rotação
                diária de mensagens/fotos com pausa aleatória anti-ban entre envios.
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono tabular-nums text-slate-300">
              <span>Rotação sequencial ou aleatória</span>
              <span>Intervalo 3s a 10s entre grupos</span>
              <span>Sem mensalidade de API</span>
            </div>
          </article>

          {/* 05 - Multi-terminal Wi-Fi */}
          <article className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-7 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                05. Multi-terminais no Wi-Fi
              </h3>
              <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">
                Aponte a câmera do celular, tablet ou outro caixa para o QR Code na mesma rede
                Wi-Fi. Vendas, estoque e caixa sincronizam na hora sem taxa por dispositivo.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              http://192.168.x.x:3000
            </div>
          </article>
        </div>

        {/* Persuasive Value Comparison Table */}
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                Por que pagar R$ 49,99 uma vez compensa logo no primeiro mês
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Compare o dia a dia sem um sistema integrado com o pacote completo do NextCore PDV.
              </p>
            </div>
            <button
              type="button"
              onClick={onBuyClick}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Aproveitar R$ 49,99</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {VALUE_COMPARISON.map((row) => (
              <div
                key={row.topic}
                className="grid md:grid-cols-12 gap-3 md:gap-6 px-6 sm:px-8 py-4 text-sm items-start"
              >
                <div className="md:col-span-3 font-semibold text-[#0B1120]">
                  {row.topic}
                </div>
                <div className="md:col-span-4 flex items-start gap-2 text-slate-500">
                  <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{row.without}</span>
                </div>
                <div className="md:col-span-5 flex items-start gap-2 text-[#0B1120] font-medium">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{row.withNextCore}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
