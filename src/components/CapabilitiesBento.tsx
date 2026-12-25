import { PdvShortcutDemo } from './PdvShortcutDemo';

export function CapabilitiesBento() {
  return (
    <section id="recursos" className="py-16 lg:py-24 bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#4338CA]">Recursos inclusos na licença</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
            Feito para a rotina de quem vende no balcão todo dia
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Todos os módulos vêm liberados tanto no teste grátis de 15 dias quanto na licença
            vitalícia — sem cobrar extras por usuário, terminal Wi-Fi ou disparo no WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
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
      </div>
    </section>
  );
}
