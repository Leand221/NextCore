import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Quote,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import type { TestimonialItem, TestimonialsResponse } from '../types';
import { formatDatePtBr } from '../data/productData';

interface TestimonialsSectionProps {
  onTrialPageClick: () => void;
}

const SEGMENTS = [
  'Mercado / Mercearia',
  'Loja de roupas e calçados',
  'Padaria / Cafeteria',
  'Distribuidora / Conveniência',
  'Restaurante / Lanchonete',
  'Eletrônicos / Assistência',
  'Pet shop / Farmácia',
  'Outro comércio',
];

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function StarRow({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Nota ${value} de 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= Math.round(value)
              ? `${iconClass} fill-amber-400 text-amber-400`
              : `${iconClass} text-slate-300`
          }
        />
      ))}
    </div>
  );
}

export function TestimonialsSection({ onTrialPageClick }: TestimonialsSectionProps) {
  const [data, setData] = useState<TestimonialsResponse>({
    testimonials: [],
    totalCount: 0,
    verifiedCount: 0,
    averageRating: null,
  });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Submission form state
  const [authorName, setAuthorName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [segment, setSegment] = useState(SEGMENTS[0]);
  const [cityState, setCityState] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState<TestimonialItem | null>(null);

  const fetchTestimonials = useCallback(async () => {
    try {
      const res = await fetch('/api/testimonials');
      if (!res.ok) return;
      const payload = (await res.json()) as TestimonialsResponse;
      if (Array.isArray(payload.testimonials)) {
        setData(payload);
      }
    } catch {
      // Keep quiet on network failure so the landing page remains uninterrupted
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTestimonials();
  }, [fetchTestimonials]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openModal = () => {
    setFormError('');
    setSubmitSuccess(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          businessName,
          segment,
          cityState,
          rating,
          quote,
          orderRef: orderRef.trim() || undefined,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await res.json() : null;

      if (!res.ok) {
        setFormError(
          payload && typeof payload.error === 'string'
            ? payload.error
            : 'Não foi possível enviar seu depoimento agora. Tente novamente.'
        );
        return;
      }

      const created = payload?.testimonial as TestimonialItem | undefined;
      if (created) {
        setSubmitSuccess(created);
        setData((prev) => {
          const nextItems = [created, ...prev.testimonials];
          const totalCount = prev.totalCount + 1;
          const verifiedCount = prev.verifiedCount + (created.verifiedPurchase ? 1 : 0);
          const avg =
            Math.round(
              (nextItems.reduce((acc, item) => acc + item.rating, 0) / nextItems.length) * 10
            ) / 10;
          return {
            testimonials: nextItems,
            totalCount,
            verifiedCount,
            averageRating: avg,
          };
        });
        setAuthorName('');
        setBusinessName('');
        setCityState('');
        setRating(5);
        setQuote('');
        setOrderRef('');
      }
    } catch {
      setFormError('Erro de conexão ao enviar sua avaliação.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasTestimonials = data.testimonials.length > 0;

  return (
    <section id="depoimentos" className="py-16 lg:py-24 bg-[#F8FAFC] border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {hasTestimonials ? (
          <>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#4338CA]">
                  Depoimentos reais · Enviados por comerciantes
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120] [text-wrap:balance]">
                  Quem usa no balcão conta como o NextCore PDV mudou a rotina
                </h2>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                  {data.averageRating !== null && (
                    <div className="inline-flex items-center gap-2">
                      <StarRow value={data.averageRating} size="md" />
                      <span className="font-mono tabular-nums font-semibold text-[#0B1120]">
                        {data.averageRating.toFixed(1).replace('.', ',')} / 5,0
                      </span>
                    </div>
                  )}
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {data.totalCount} {data.totalCount === 1 ? 'avaliação real' : 'avaliações reais'}
                  </span>
                  {data.verifiedCount > 0 && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium tabular-nums">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        {data.verifiedCount}{' '}
                        {data.verifiedCount === 1 ? 'compra verificada' : 'compras verificadas'}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1120] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Enviar meu depoimento</span>
              </button>
            </div>

            <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.testimonials.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <StarRow value={item.rating} />
                      {item.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Compra verificada</span>
                        </span>
                      )}
                    </div>

                    <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                      “{item.quote}”
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-lg bg-[#0B1120] text-white text-xs font-semibold flex items-center justify-center shrink-0"
                    >
                      {getInitials(item.authorName)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B1120] truncate">
                        {item.authorName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {item.businessName}
                        {item.cityState ? ` · ${item.cityState}` : ''}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {item.segment} · {formatDatePtBr(item.createdAt)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-sm font-medium text-[#4338CA]">
                  Transparência total · Zero avaliações inventadas
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120] [text-wrap:balance]">
                  Espaço dedicado a depoimentos reais de comerciantes
                </h2>
                <p className="mt-3 text-base text-slate-600 leading-relaxed">
                  Não exibimos relatos fabricados. Cada avaliação publicada aqui vem diretamente
                  de lojistas que usam o NextCore PDV no dia a dia — e compradores licenciados
                  recebem o selo de compra verificada ao informar o código do pedido.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={openModal}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>Publicar meu depoimento</span>
                </button>

                <button
                  type="button"
                  onClick={onTrialPageClick}
                  className="inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-[#0B1120] hover:text-[#4338CA] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Testar grátis por 15 dias
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className="rounded-2xl bg-[#070B14] border border-slate-800 p-6 sm:p-8 text-white space-y-6 shadow-[0_24px_60px_-28px_rgba(7,11,20,0.65)]"
                style={{
                  backgroundImage:
                    'radial-gradient(ellipse 65% 55% at 88% 12%, rgba(16, 185, 129, 0.16), transparent 68%)',
                }}
              >
                <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
                  <div>
                    <p className="text-xs font-medium text-emerald-300">
                      Avaliação verificada pelo servidor
                    </p>
                    <h3 className="mt-1 text-xl font-bold tracking-tight">
                      Já usa o NextCore PDV na sua loja?
                    </h3>
                  </div>
                  <Quote className="w-7 h-7 text-slate-600 shrink-0" />
                </div>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div>
                    <p className="font-mono tabular-nums text-xs text-emerald-300">01</p>
                    <p className="mt-1 text-sm font-semibold text-white">Agilidade no caixa</p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Conte como ficou o atendimento com leitor, atalhos e maquininha integrada.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xs text-emerald-300">02</p>
                    <p className="mt-1 text-sm font-semibold text-white">Economia sem aluguel</p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Compartilhe quanto sua loja economiza trocando mensalidades por licença única.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xs text-emerald-300">03</p>
                    <p className="mt-1 text-sm font-semibold text-white">Controle real</p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Fale sobre fechamento de turno, estoque e acompanhamento no DRE.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Informe seu nº de pedido ou chave para ativar o selo{' '}
                      <strong className="text-white">Compra verificada</strong>.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={openModal}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Escrever avaliação</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Submission modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="testimonial-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/70 backdrop-blur-xs overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg my-auto rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <h2 id="testimonial-modal-title" className="text-xl font-bold text-[#0B1120]">
                  Enviar depoimento real
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Ajude outros comerciantes contando sua experiência com o NextCore PDV.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar formulário de depoimento"
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-[#0B1120] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {submitSuccess ? (
                <div className="space-y-4 text-center py-4">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <div>
                    <h3 className="text-lg font-bold text-[#0B1120]">
                      Depoimento publicado com sucesso!
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {submitSuccess.verifiedPurchase
                        ? 'Sua compra foi validada e o depoimento já aparece com o selo Compra verificada.'
                        : 'Obrigado por compartilhar sua experiência real com outros comerciantes.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1120] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Ver no site
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {formError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                      {formError}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="tm-name" className="block text-xs font-semibold text-slate-700 mb-1">
                        Seu nome
                      </label>
                      <input
                        id="tm-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={60}
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="Ex.: Carlos Almeida"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                      />
                    </div>
                    <div>
                      <label htmlFor="tm-business" className="block text-xs font-semibold text-slate-700 mb-1">
                        Nome do comércio
                      </label>
                      <input
                        id="tm-business"
                        type="text"
                        required
                        minLength={2}
                        maxLength={70}
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Ex.: Mercadinho Central"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="tm-segment" className="block text-xs font-semibold text-slate-700 mb-1">
                        Segmento
                      </label>
                      <select
                        id="tm-segment"
                        value={segment}
                        onChange={(e) => setSegment(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                      >
                        {SEGMENTS.map((seg) => (
                          <option key={seg} value={seg}>
                            {seg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="tm-city" className="block text-xs font-semibold text-slate-700 mb-1">
                        Cidade / UF (opcional)
                      </label>
                      <input
                        id="tm-city"
                        type="text"
                        maxLength={50}
                        value={cityState}
                        onChange={(e) => setCityState(e.target.value)}
                        placeholder="Ex.: Campinas, SP"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Sua nota
                    </span>
                    <div className="inline-flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          aria-label={`Dar nota ${value} de 5`}
                          className="p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Star
                            className={
                              value <= rating
                                ? 'w-6 h-6 fill-amber-400 text-amber-400'
                                : 'w-6 h-6 text-slate-300'
                            }
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-mono tabular-nums text-slate-500">
                        {rating}/5
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="tm-quote" className="block text-xs font-semibold text-slate-700">
                        Seu depoimento
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400">
                        {quote.length}/420
                      </span>
                    </div>
                    <textarea
                      id="tm-quote"
                      required
                      minLength={20}
                      maxLength={420}
                      rows={4}
                      value={quote}
                      onChange={(e) => setQuote(e.target.value)}
                      placeholder="Conte o que mais ajudou no dia a dia da sua loja (maquininha, velocidade no caixa, economia sem mensalidade, controle de estoque...)"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15 resize-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="tm-order" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nº do pedido ou chave (opcional — para selo Compra verificada)
                    </label>
                    <input
                      id="tm-order"
                      type="text"
                      maxLength={40}
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value)}
                      placeholder="Ex.: NC-XXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Publicando...</span>
                      </>
                    ) : (
                      <span>Publicar depoimento</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
