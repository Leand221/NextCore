import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { formatBrl } from '../data/productData';

interface SavingsCalculatorProps {
  onBuyClick: () => void;
}

const NEXTCORE_PRICE = 49.99;
const ORIGINAL_PRICE = 129.9;
const PERIOD_OPTIONS = [12, 24, 36] as const;

const PRESETS = [
  { label: 'Comércio pequeno', fee: 89 },
  { label: 'Loja padrão', fee: 129 },
  { label: 'Vários caixas', fee: 199 },
] as const;

export function SavingsCalculator({ onBuyClick }: SavingsCalculatorProps) {
  const [monthlyFee, setMonthlyFee] = useState(129);
  const [months, setMonths] = useState<(typeof PERIOD_OPTIONS)[number]>(24);

  const rivalTotal = monthlyFee * months;
  const savings = Math.max(0, rivalTotal - NEXTCORE_PRICE);
  const nextCoreWidthPct = Math.max(3, Math.min(100, (NEXTCORE_PRICE / rivalTotal) * 100));
  const paybackDays = Math.max(1, Math.round((NEXTCORE_PRICE / monthlyFee) * 30));

  return (
    <section
      id="economia"
      className="relative py-20 lg:py-28 bg-[#070B14] text-white border-y border-white/10 overflow-x-clip"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 55% 60% at 80% 50%, rgba(16, 185, 129, 0.14), transparent 65%), radial-gradient(ellipse 45% 45% at 15% 20%, rgba(79, 70, 229, 0.18), transparent 65%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Top punchy savings headline */}
        <div className="max-w-3xl">
          <p className="text-sm font-semibold text-emerald-300">
            Promoção de R$ 129,90 por R$ 49,99 · Economia real no seu bolso
          </p>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
            Um sistema por assinatura come o seu lucro todo mês. Aqui você paga uma vez.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            Simule abaixo quanto você deixa de gastar saindo de um PDV com mensalidade para o
            NextCore PDV vitalício.
          </p>
        </div>

        {/* Highlighted 3-number annual snapshot strip */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#0F172A]/90 border border-white/10 p-6">
            <p className="text-xs font-medium text-slate-400">Em 1 ano (12 meses)</p>
            <p className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white">
              {formatBrl(Math.max(0, monthlyFee * 12 - NEXTCORE_PRICE))}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              economizados vs {formatBrl(monthlyFee * 12)} na assinatura
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/35 p-6">
            <p className="text-xs font-semibold text-emerald-300">Em 2 anos (24 meses)</p>
            <p className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-emerald-200">
              {formatBrl(Math.max(0, monthlyFee * 24 - NEXTCORE_PRICE))}
            </p>
            <p className="mt-1 text-xs text-emerald-200/80">
              que permanecem direto no caixa da loja
            </p>
          </div>
          <div className="rounded-2xl bg-[#0F172A]/90 border border-white/10 p-6">
            <p className="text-xs font-medium text-slate-400">Em 3 anos (36 meses)</p>
            <p className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white">
              {formatBrl(Math.max(0, monthlyFee * 36 - NEXTCORE_PRICE))}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              sem pagar nenhuma renovação anual
            </p>
          </div>
        </div>

        {/* Interactive Calculator Panel */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Controls */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <p className="text-sm font-medium text-slate-300 mb-2.5">
                  Escolha um perfil parecido com o seu
                </p>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                  {PRESETS.map((preset) => {
                    const active = monthlyFee === preset.fee;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setMonthlyFee(preset.fee)}
                        className={`px-2 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#0B1120]'
                            : 'text-slate-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <span className="block truncate">{preset.label}</span>
                        <span className="block font-mono tabular-nums mt-0.5 opacity-80">
                          R$ {preset.fee}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="rival-fee" className="text-sm font-medium text-slate-300">
                    Ou ajuste a mensalidade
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

            <div className="pt-4 border-t border-white/10 text-xs text-slate-300 flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Por <strong className="text-white">R$ 49,99</strong>, o NextCore PDV se paga em
                aproximadamente <strong className="text-emerald-300">{paybackDays} dias</strong>{' '}
                comparado a um aluguel de {formatBrl(monthlyFee)}/mês.
              </span>
            </div>
          </div>

          {/* Big Savings Output */}
          <div
            className="lg:col-span-7 rounded-2xl border border-emerald-400/25 p-7 sm:p-9 flex flex-col justify-between gap-7"
            style={{
              backgroundColor: '#0C1426',
              backgroundImage:
                'radial-gradient(ellipse 65% 55% at 88% 15%, rgba(16, 185, 129, 0.18), transparent 70%)',
            }}
          >
            <div className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-emerald-300">
                    Sua economia em {months} meses
                  </p>
                  <p className="mt-1 font-mono tabular-nums text-5xl sm:text-6xl font-bold text-white tracking-tight">
                    {formatBrl(savings)}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-mono tabular-nums text-slate-400 line-through">
                    De {formatBrl(ORIGINAL_PRICE)}
                  </p>
                  <p className="text-xl font-mono tabular-nums font-bold text-emerald-300">
                    por {formatBrl(NEXTCORE_PRICE)}
                  </p>
                  <p className="text-xs text-slate-400">62% OFF · único</p>
                </div>
              </div>

              <div className="space-y-5 pt-2">
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-slate-300">PDV com mensalidade ({months} meses)</span>
                    <span className="font-mono tabular-nums font-semibold text-rose-300">
                      {formatBrl(rivalTotal)}
                    </span>
                  </div>
                  <div className="h-4 w-full rounded-full bg-white/8 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-rose-400/85" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-white font-semibold">NextCore PDV (licença vitalícia)</span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-300">
                      {formatBrl(NEXTCORE_PRICE)}
                    </span>
                  </div>
                  <div className="h-4 w-full rounded-full bg-white/8 overflow-hidden">
                    <div
                      className="h-full w-full rounded-full bg-emerald-400 transition-transform duration-300 origin-left"
                      style={{
                        transform: `scaleX(${nextCoreWidthPct / 100})`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-300">
                Pague menos que metade de 1 mensalidade e use para sempre.
              </p>
              <button
                type="button"
                onClick={onBuyClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-bold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_14px_34px_-12px_rgba(79,70,229,0.65)]"
              >
                <span>Garantir por R$ 49,99</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
