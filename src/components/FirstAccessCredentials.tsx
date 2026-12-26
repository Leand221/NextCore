import { useState } from 'react';
import { Check, Copy, KeyRound } from 'lucide-react';

interface FirstAccessCredentialsProps {
  compact?: boolean;
}

export function FirstAccessCredentials({ compact = false }: FirstAccessCredentialsProps) {
  const [copiedField, setCopiedField] = useState<'user' | 'pass' | null>(null);

  const handleCopy = async (value: string, field: 'user' | 'pass') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1800);
    } catch {
      // Ignore if clipboard access is blocked
    }
  };

  return (
    <div
      className={
        compact
          ? 'rounded-xl bg-[#0B1120] border border-slate-800 p-3.5 text-white space-y-2.5'
          : 'rounded-xl bg-[#0B1120] border border-slate-800 p-4 sm:p-5 text-white space-y-3'
      }
    >
      <div className="flex items-start gap-2.5">
        <KeyRound className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <p className={compact ? 'text-xs font-semibold text-white' : 'text-sm font-bold text-white'}>
            Senha de primeiro acesso
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Use os dados abaixo ao abrir o NextCore PDV pela primeira vez.
          </p>
        </div>
      </div>

      <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid sm:grid-cols-2 gap-2.5'}>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 border border-slate-700/80 px-3 py-2">
          <div className="min-w-0">
            <span className="block text-[11px] text-slate-400">Conta</span>
            <code className="font-mono text-sm font-semibold text-emerald-300">admin</code>
          </div>
          <button
            type="button"
            onClick={() => void handleCopy('admin', 'user')}
            aria-label="Copiar conta de primeiro acesso"
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {copiedField === 'user' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 border border-slate-700/80 px-3 py-2">
          <div className="min-w-0">
            <span className="block text-[11px] text-slate-400">Senha</span>
            <code className="font-mono text-sm font-semibold text-emerald-300">admin</code>
          </div>
          <button
            type="button"
            onClick={() => void handleCopy('admin', 'pass')}
            aria-label="Copiar senha de primeiro acesso"
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {copiedField === 'pass' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
