import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { formatBrl } from '../data/productData';

interface SavingsCalculatorProps {
  onBuyClick: () => void;
}

const NEXTCORE_PRICE = 49.99;
const PERIOD_OPTIONS = [12, 24, 36] as const;

export function SavingsCalculator({ onBuyClick }: SavingsCalculatorProps) {
  const [monthlyFee, setMonthlyFee] = useState(129);
  const [months, setMonths] = useState<(typeof PERIOD_OPTIONS)[number]>(24);

  const rivalTotal = monthlyFee * months;
  const savings = Math.max(0, rivalTotal - NEXTCORE_PRICE);
  const nextCoreWidthPct = Math.max(4, Math.min(100, (NEXTCORE_PRICE / rivalTotal) * 100));

  return (
    <section id="economia" className="py-16 lg:py-24 bg-[#070B14] text-white border-y border-white/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left explanation + controls */}
          <div className="lg:col-span-6 space-y-7">
            <div>
              <p className="text-sm font-medium text-indigo-300">Conta na ponta do lápis</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Quanto fica no seu caixa sem mensalidade
              </h2>
              <p className="mt-3 text-base text-slate-300 leading-relaxed">
                Ajuste o valor de um PDV por assinatura e o tempo de uso para comparar com o
                pagamento único de R$ 49,99 do NextCore PDV.
              </p>
            </div>

            <div className="space-y-6 pt-2">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="rival-fee" className="text-sm font-medium text-slate-300">
                    Mensalidade de outro sistema
                  </label>
                  <span className="font-mono tabular-nums text-xl font-bold text-white">
                    {formatBrl(monthlyFee)}/mês
                  </span>
                </div>
                <input
                  id="rival-fee"
                  type="range"
                  min={59}
                  max={299}
                  step={10}
                  value={monthlyFee}
                  onChange={(e) => setMonthlyFee(Number(e.target.value))}
                  className="nc-slider w-full cursor-pointer"
                />
                <div className="flex justify-between text-xs font-mono tabular-nums text-slate-500">
                  <span>R$ 59</span>
                  <span>R$ 179</span>
                  <span>R$ 299</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-medium text-slate-300">Período comparado</p>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
                  {PERIOD_OPTIONS.map((period) => {
                    const active = period === months;
                    return (
                      <button
                        key={period}
                        type="button"
                        onClick={() => setMonths(period)}
                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#0B1120]'
                            : 'text-slate-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {period} meses
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right visual comparison */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#0F172A] border border-white/10 p-7 sm:p-8 space-y-7">
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-slate-300">PDV com mensalidade ({months} meses)</span>
                    <span className="font-mono tabular-nums font-semibold text-rose-300">
                      {formatBrl(rivalTotal)}
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-white/8 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-rose-400/80 transition-transform duration-300 origin-left" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-white font-semibold">NextCore PDV (licença vitalícia)</span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-300">
                      {formatBrl(NEXTCORE_PRICE)}
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-white/8 overflow-hidden">
                    <div
                      className="h-full w-full rounded-full bg-emerald-400 transition-transform duration-300 origin-left"
                      style={{
                        transform: `scaleX(${nextCoreWidthPct / 100})`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                  <p className="text-xs text-slate-400">
                    Economia estimada em {months} meses
                  </p>
                  <p className="mt-1 font-mono tabular-nums text-4xl font-bold text-white">
                    {formatBrl(savings)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onBuyClick}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Garantir por R$ 49,99</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
