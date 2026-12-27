import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Loader2, ShieldCheck, X } from 'lucide-react';
import type { LeadIntent } from '../types';

interface LeadCaptureModalProps {
  open: boolean;
  intent: LeadIntent;
  initialName?: string;
  initialPhone?: string;
  onClose: () => void;
  onSuccess: (lead: { name: string; phone: string; intent: LeadIntent }) => void;
}

function formatBrPhone(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  digits = digits.slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function LeadCaptureModal({
  open,
  intent,
  initialName = '',
  initialPhone = '',
  onClose,
  onSuccess,
}: LeadCaptureModalProps) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(initialName);
      setPhone(formatBrPhone(initialPhone));
      setError('');
    }
  }, [open, initialName, initialPhone]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isBuy = intent === 'buy';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = phone.replace(/\D/g, '');
    if (name.trim().length < 2) {
      setError('Informe seu nome para continuar.');
      return;
    }
    if (digits.length < 10) {
      setError('Informe seu telefone ou WhatsApp com DDD.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          intent,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok) {
        setError(
          data && typeof data.error === 'string'
            ? data.error
            : 'Não foi possível salvar seu cadastro. Tente novamente.'
        );
        return;
      }
      onSuccess({ name: name.trim(), phone: phone.trim(), intent });
    } catch {
      setError('Erro de conexão ao enviar seu cadastro.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/70 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md my-auto rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#4338CA]">
              {isBuy ? 'Antes de ir para o pagamento' : 'Antes de baixar grátis (15 dias)'}
            </p>
            <h2 id="lead-modal-title" className="mt-1 text-xl font-bold text-[#0B1120]">
              {isBuy ? 'Cadastro rápido para comprar' : 'Cadastro rápido para baixar'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isBuy
                ? 'Informe seu nome e WhatsApp para agilizar seu pedido de R$ 49,99.'
                : 'Informe seu nome e WhatsApp para liberar o download gratuito na hora.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar cadastro"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-[#0B1120] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="lead-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Nome
            </label>
            <input
              id="lead-name"
              type="text"
              required
              autoFocus
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: João Silva"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
            />
          </div>

          <div>
            <label htmlFor="lead-phone" className="block text-xs font-semibold text-slate-700 mb-1">
              Telefone / WhatsApp com DDD
            </label>
            <input
              id="lead-phone"
              type="tel"
              required
              maxLength={16}
              value={phone}
              onChange={(e) => setPhone(formatBrPhone(e.target.value))}
              placeholder="(11) 99999-9999"
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={
              isBuy
                ? 'w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 rounded-lg transition-colors cursor-pointer'
                : 'w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 rounded-lg transition-colors cursor-pointer'
            }
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <span>{isBuy ? 'Continuar para compra' : 'Liberar download grátis'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Cadastro rápido, sem cartão e sem compromisso.</span>
          </p>
        </form>
      </div>
    </div>
  );
}
