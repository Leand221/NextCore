import { useState } from 'react';
import { formatBrl } from '../data/productData';

type DemoActionId = 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6';

const SHORTCUTS: Array<{
  key: DemoActionId;
  label: string;
  description: string;
}> = [
  { key: 'F1', label: 'Limpar', description: 'Zera o carrinho atual em 1 toque.' },
  { key: 'F3', label: 'Desconto', description: 'Aplica desconto de 10% no total da venda.' },
  { key: 'F4', label: 'Salvar', description: 'Guarda o pedido em Vendas Salvas (Mesa 01).' },
  { key: 'F5', label: 'Orçam.', description: 'Gera orçamento sem baixar o estoque.' },
  { key: 'F6', label: 'Cliente', description: 'Vincula cliente para histórico e pontos.' },
  { key: 'F2', label: 'Finalizar', description: 'Fecha a venda com Pix + Dinheiro.' },
];

const INITIAL_ITEMS = [
  { name: 'Açaí 1L', qty: 1, price: 26.1 },
  { name: 'Cascão', qty: 2, price: 9.0 },
  { name: 'Coca Lata 350 ml', qty: 2, price: 4.5 },
];

export function PdvShortcutDemo() {
  const [hasItems, setHasItems] = useState(true);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [customer, setCustomer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('Clique em uma tecla abaixo para testar o ritmo do caixa.');
  const [lastKey, setLastKey] = useState<DemoActionId | null>(null);

  const subtotal = hasItems
    ? INITIAL_ITEMS.reduce((acc, item) => acc + item.qty * item.price, 0)
    : 0;
  const discount = discountApplied ? subtotal * 0.1 : 0;
  const total = Math.max(0, subtotal - discount);

  const triggerShortcut = (key: DemoActionId) => {
    setLastKey(key);
    if (key === 'F1') {
      setHasItems(false);
      setDiscountApplied(false);
      setCustomer(null);
      setFeedback('F1 · Carrinho limpo. Clique em qualquer outra tecla para recarregar o exemplo.');
      return;
    }
    if (!hasItems) {
      setHasItems(true);
    }
    if (key === 'F3') {
      setDiscountApplied((prev) => {
        const next = !prev;
        setFeedback(
          next
            ? 'F3 · Desconto de 10% aplicado no cupom.'
            : 'F3 · Desconto removido do cupom.'
        );
        return next;
      });
    } else if (key === 'F4') {
      setFeedback('F4 · Pedido salvo em "Vendas Salvas" como MESA 01 para resgatar depois.');
    } else if (key === 'F5') {
      setFeedback('F5 · Orçamento gerado pronto para enviar ou imprimir sem mexer no estoque.');
    } else if (key === 'F6') {
      setCustomer((prev) => {
        const next = prev ? null : 'Marina Oliveira';
        setFeedback(
          next
            ? 'F6 · Cliente Marina Oliveira vinculada para fidelidade e histórico.'
            : 'F6 · Cliente desvinculada da venda.'
        );
        return next;
      });
    } else if (key === 'F2') {
      setFeedback(
        `F2 · Venda finalizada: ${formatBrl(total)} (Dinheiro + Pix) com comprovante térmico.`
      );
    }
  };

  return (
    <div className="rounded-2xl bg-[#070B14] border border-slate-800 p-5 sm:p-6 text-white flex flex-col justify-between gap-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-indigo-300">
            Simulador rápido de atalhos do balcão
          </p>
          {customer && (
            <span className="text-xs text-slate-300 truncate max-w-[160px]">
              Cliente: {customer}
            </span>
          )}
        </div>

        {/* Receipt preview */}
        <div className="rounded-xl bg-[#0F172A] border border-white/10 p-4 space-y-2.5 min-h-[126px]">
          {hasItems ? (
            <>
              <div className="space-y-1.5 text-sm">
                {INITIAL_ITEMS.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-4 text-slate-200"
                  >
                    <span className="truncate">
                      {item.qty}x {item.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-300 shrink-0">
                      {formatBrl(item.qty * item.price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-baseline justify-between gap-4">
                <span className="text-xs text-slate-400">
                  {discountApplied ? 'Total com 10% desc.' : 'Total da venda'}
                </span>
                <span className="font-mono tabular-nums text-xl font-bold text-white">
                  {formatBrl(total)}
                </span>
              </div>
            </>
          ) : (
            <div className="h-full min-h-[92px] flex items-center justify-center text-sm text-slate-400">
              Carrinho vazio
            </div>
          )}
        </div>

        <p className="text-xs text-emerald-300 min-h-[32px] leading-relaxed">
          {feedback}
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {SHORTCUTS.map((item) => {
            const isPrimary = item.key === 'F2';
            const isActive = lastKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => triggerShortcut(item.key)}
                title={item.description}
                className={`px-2 py-2.5 rounded-lg text-center transition-colors cursor-pointer border ${
                  isPrimary
                    ? 'bg-[#4F46E5] hover:bg-[#4338CA] border-indigo-400/40 text-white'
                    : isActive
                    ? 'bg-white text-[#0B1120] border-white'
                    : 'bg-white/5 hover:bg-white/12 text-slate-200 border-white/10'
                }`}
              >
                <span className="block font-mono text-[11px] font-semibold leading-none">
                  {item.key}
                </span>
                <span className="block mt-1 text-[11px] leading-none truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
