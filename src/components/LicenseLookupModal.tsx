import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Download, KeyRound, Loader2, X } from 'lucide-react';
import type { LookupResponse } from '../types';
import { formatDatePtBr } from '../data/productData';
import { FirstAccessCredentials } from './FirstAccessCredentials';

interface LicenseLookupModalProps {
  open: boolean;
  onClose: () => void;
  onOpenOrderCheckout: (orderId: string) => void;
}

export function LicenseLookupModal({
  open,
  onClose,
  onOpenOrderCheckout,
}: LicenseLookupModalProps) {
  const [email, setEmail] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<LookupResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/licenses/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, reference }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Não encontramos nenhuma licença com esses dados.');
        return;
      }
      setResult(data as LookupResponse);
    } catch {
      setError('Erro de conexão ao consultar sua licença.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lookup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/70 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md my-auto rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 id="lookup-title" className="text-xl font-bold text-[#0B1120]">
              Recuperar licença e instalador
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Informe seu e-mail e o código do pedido ou chave.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar consulta de licença"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-[#0B1120] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="lk-email" className="block text-xs font-semibold text-slate-700 mb-1">
                E-mail cadastrado
              </label>
              <input
                id="lk-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@sualoja.com.br"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
              />
            </div>

            <div>
              <label htmlFor="lk-ref" className="block text-xs font-semibold text-slate-700 mb-1">
                Nº do pedido, código de teste ou chave
              </label>
              <input
                id="lk-ref"
                type="text"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Ex.: NC-XXXX ou NCT-XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#0B1120] hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Consultando...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Consultar licença</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
              {error}
            </div>
          )}

          {result?.kind === 'order' && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Pedido {result.order.orderId}</span>
                <span className="font-semibold text-[#0B1120]">
                  {result.order.status === 'paid'
                    ? 'Pago · Vitalícia'
                    : result.order.status === 'pending'
                    ? 'Aguardando pagamento'
                    : 'Não aprovado'}
                </span>
              </div>

              {result.order.status === 'paid' && result.order.licenseKey && (
                <>
                  <div className="flex items-center justify-between gap-2 bg-[#0B1120] text-emerald-300 px-3 py-2.5 rounded-lg">
                    <code className="font-mono text-sm font-semibold">
                      {result.order.licenseKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopy(result.order.licenseKey!)}
                      className="text-xs text-white/80 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {result.order.downloadUrl && (
                    <a
                      href={result.order.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Baixar novamente</span>
                    </a>
                  )}
                  <FirstAccessCredentials compact />
                </>
              )}

              {result.order.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => onOpenOrderCheckout(result.order.orderId)}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors cursor-pointer"
                >
                  Retomar pagamento
                </button>
              )}
            </div>
          )}

          {result?.kind === 'trial' && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Teste {result.trial.trialId}</span>
                <span className="font-semibold text-[#0B1120]">
                  {result.trial.isExpired
                    ? 'Expirado'
                    : `${result.trial.daysRemaining} dia(s) restante(s)`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 bg-[#0B1120] text-emerald-300 px-3 py-2.5 rounded-lg">
                <code className="font-mono text-sm font-semibold">{result.trial.licenseKey}</code>
                <button
                  type="button"
                  onClick={() => void handleCopy(result.trial.licenseKey)}
                  className="text-xs text-white/80 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Validade: {formatDatePtBr(result.trial.expiresAt)}
              </p>
              {!result.trial.isExpired && (
                <>
                  <a
                    href={result.trial.downloadUrl}
                    download
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar instalador de teste</span>
                  </a>
                  <FirstAccessCredentials compact />
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
