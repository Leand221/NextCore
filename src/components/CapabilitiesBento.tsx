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

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 01 - Wide */}
          <article className="md:col-span-2 rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                01. Frente de caixa de alta velocidade
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                Leia produtos pelo código de barras, pesquise por nome ou código interno e
                aplique quantidade ou desconto sem tirar a mão do teclado. Aceita pagamento
                dividido na mesma venda (por exemplo, parte em dinheiro e parte no Pix) e imprime
                direto na impressora térmica.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono tabular-nums text-slate-600">
              <span>F1 Limpar</span>
              <span>F2 Finalizar</span>
              <span>F3 Desconto</span>
              <span>F4 Salvar comanda</span>
              <span>F5 Orçamento</span>
              <span>F6 Cliente</span>
            </div>
          </article>

          {/* 02 - Narrow */}
          <article className="rounded-2xl bg-white border border-slate-200 p-7 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                02. Fechamento auditável
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
                Gaveta esperada calculada com abertura, suprimento e sangria. Todo item cancelado
                fica registrado com motivo, valor e operador.
              </p>
            </div>
            <p className="pt-4 border-t border-slate-100 text-xs text-slate-500">
              Dinheiro · Pix · Crédito · Débito
            </p>
          </article>

          {/* 03 - Narrow */}
          <article className="rounded-2xl bg-white border border-slate-200 p-7 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                03. Financeiro e DRE real
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
                Lance contas a pagar, fornecedores, vencimentos e entradas extras. O sistema
                apresenta a margem líquida real do período automaticamente.
              </p>
            </div>
            <p className="pt-4 border-t border-slate-100 text-xs text-slate-500">
              Contas vencidas · Categorias · CMV
            </p>
          </article>

          {/* 04 - Wide dark accent matching NextCore navy identity */}
          <article className="md:col-span-2 rounded-2xl bg-[#0B1120] border border-slate-800 p-7 sm:p-8 text-white flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold tracking-wide">
                04. Bot automático para grupos do WhatsApp
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-300 leading-relaxed max-w-2xl">
                Divulgue promoções do dia sem pagar ferramentas externas. Conecte via QR Code,
                escolha os dias e horários, cadastre fotos e textos com rotação diária e deixe
                o envio rodar com pausa aleatória entre grupos para evitar bloqueios.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono tabular-nums text-slate-300">
              <span>Rotação sequencial ou aleatória</span>
              <span>Intervalo 3s a 10s entre grupos</span>
              <span>Sincronia automática de grupos</span>
            </div>
          </article>

          {/* 05 */}
          <article className="md:col-span-2 rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="text-xl font-bold text-[#0B1120]">
                05. Multi-terminais na mesma rede Wi-Fi
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
                O computador principal hospeda o sistema localmente. Qualquer celular, tablet ou
                caixa secundário conectado no mesmo roteador acessa o NextCore PDV via QR Code
                com estoque e vendas sincronizados na hora.
              </p>
            </div>
            <div className="shrink-0 font-mono text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              http://192.168.x.x:3000
            </div>
          </article>

          {/* 06 */}
          <article className="rounded-2xl bg-white border border-slate-200 p-7 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-xl font-bold text-[#0B1120]">
                06. Comandas e relatórios
              </h3>
              <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
                Salve mesas e rascunhos para finalizar depois, veja horários de pico e exporte
                todo o histórico em PDF ou CSV.
              </p>
            </div>
            <p className="pt-4 border-t border-slate-100 text-xs text-slate-500">
              Produtos campeões · Exportação PDF/CSV
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
