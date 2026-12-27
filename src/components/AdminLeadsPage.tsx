import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type { AdminLeadsResponse, AdminStatusResponse, LeadIntent, LeadItem } from '../types';

interface AdminLeadsPageProps {
  onBackHome: () => void;
}

function csvSafeCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function buildWhatsAppUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const full = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
  return `https://wa.me/${full}`;
}

export function AdminLeadsPage({ onBackHome }: AdminLeadsPageProps) {
  const [token, setToken] = useState<string | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [leadsData, setLeadsData] = useState<AdminLeadsResponse>({
    leads: [],
    totalLeads: 0,
    trialLeads: 0,
    buyLeads: 0,
    paidOrdersCount: 0,
  });
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadsError, setLeadsError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [intentFilter, setIntentFilter] = useState<'all' | LeadIntent>('all');
  const [copiedLicenseId, setCopiedLicenseId] = useState<string | null>(null);

  const handleCopyLicense = async (licenseKey: string, leadId: string) => {
    try {
      await navigator.clipboard.writeText(licenseKey);
      setCopiedLicenseId(leadId);
      window.setTimeout(() => setCopiedLicenseId((prev) => (prev === leadId ? null : prev)), 1800);
    } catch {
      // Ignore if clipboard access is blocked
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AdminStatusResponse | null) => {
        if (!active) return;
        if (data) setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch(() => {
        // Leave default state
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchLeads = useCallback(async (authToken: string) => {
    setLoadingLeads(true);
    setLeadsError('');
    try {
      const res = await fetch('/api/admin/leads', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Sessão expirada. Informe a senha novamente.');
        return;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setLeadsError(
          `O servidor retornou uma resposta inesperada (HTTP ${res.status}). Verifique se o Node.js (server.js) está ativo na Hostinger.`
        );
        return;
      }
      const data = (await res.json()) as AdminLeadsResponse & { error?: string };
      if (!res.ok) {
        setLeadsError(data.error || 'Erro ao carregar cadastros.');
        return;
      }
      setLeadsData(data);
    } catch {
      setLeadsError('Erro de conexão ao buscar cadastros.');
    } finally {
      setLoadingLeads(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void fetchLeads(token);
    }
  }, [token, fetchLeads]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok) {
        if (data && data.needsSetup) {
          setNeedsSetup(true);
        }
        setAuthError(
          data && typeof data.error === 'string'
            ? data.error
            : 'Senha incorreta. Tente novamente.'
        );
        return;
      }
      if (data && typeof data.token === 'string') {
        setNeedsSetup(false);
        setPassword('');
        setToken(data.token);
      }
    } catch {
      setAuthError('Erro de conexão ao validar a senha.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const current = token;
    setToken(null);
    setLeadsData({
      leads: [],
      totalLeads: 0,
      trialLeads: 0,
      buyLeads: 0,
      paidOrdersCount: 0,
    });
    if (current) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${current}` },
      }).catch(() => {
        // Ignore network error on logout
      });
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!token) return;
    setDeletingId(leadId);
    setLeadsError('');
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setLeadsError('Não foi possível remover este cadastro.');
        return;
      }
      setLeadsData((prev) => {
        const nextLeads = prev.leads.filter((item) => item.id !== leadId);
        return {
          ...prev,
          leads: nextLeads,
          totalLeads: nextLeads.length,
          trialLeads: nextLeads.filter((l) => l.intent === 'trial').length,
          buyLeads: nextLeads.filter((l) => l.intent === 'buy').length,
        };
      });
    } catch {
      setLeadsError('Erro de conexão ao excluir o cadastro.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredLeads = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const termDigits = term.replace(/\D/g, '');
    return leadsData.leads.filter((lead) => {
      if (intentFilter !== 'all' && lead.intent !== intentFilter) return false;
      if (!term) return true;
      const matchesName = lead.name.toLowerCase().includes(term);
      const matchesEmail = (lead.email || '').toLowerCase().includes(term);
      const matchesLicense = (lead.licenseKey || '').toLowerCase().includes(term);
      const matchesOrder = (lead.orderId || '').toLowerCase().includes(term);
      const matchesPhone =
        lead.phone.toLowerCase().includes(term) ||
        (termDigits.length >= 3 && lead.phone.replace(/\D/g, '').includes(termDigits));
      return matchesName || matchesEmail || matchesLicense || matchesOrder || matchesPhone;
    });
  }, [leadsData.leads, searchTerm, intentFilter]);

  const handleExportCsv = () => {
    const header = ['Data', 'Nome', 'Telefone', 'E-mail', 'Origem', 'Status', 'Pedido', 'Licença'];
    const rows = filteredLeads.map((lead: LeadItem) => [
      csvSafeCell(new Date(lead.createdAt).toLocaleString('pt-BR')),
      csvSafeCell(lead.name),
      csvSafeCell(lead.phone),
      csvSafeCell(lead.email || ''),
      csvSafeCell(lead.intent === 'buy' ? 'Comprar' : 'Teste grátis'),
      csvSafeCell(
        lead.orderStatus === 'paid'
          ? 'Pago'
          : lead.orderStatus === 'pending'
          ? 'Aguardando'
          : lead.orderStatus === 'rejected'
          ? 'Recusado'
          : lead.orderStatus === 'cancelled'
          ? 'Cancelado'
          : ''
      ),
      csvSafeCell(lead.orderId || ''),
      csvSafeCell(lead.licenseKey || ''),
    ]);
    const csvContent = [header.map(csvSafeCell).join(';'), ...rows.map((r) => r.join(';'))].join(
      '\n'
    );
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cadastros-nextcore-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="py-10 sm:py-16 bg-[#F8FAFC] min-h-[calc(100vh-4rem)]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B1120] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o site</span>
        </button>

        {!token ? (
          <div className="mt-10 max-w-md mx-auto rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-[#0B1120] text-emerald-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0B1120]">
              {needsSetup ? 'Configurar senha de acesso' : 'Área de cadastros'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {needsSetup
                ? 'Primeiro acesso detectado. Defina sua senha de acesso para proteger e consultar os cadastros.'
                : 'Digite sua senha para ver todos os nomes e telefones cadastrados.'}
            </p>

            {checkingStatus ? (
              <div className="py-8 flex items-center justify-center text-slate-500 gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Carregando...</span>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    {authError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-pass"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    {needsSetup ? 'Nova senha' : 'Senha'}
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    required
                    autoFocus
                    minLength={needsSetup ? 4 : 1}
                    maxLength={64}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite a senha"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#0B1120] hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verificando...</span>
                    </>
                  ) : (
                    <span>{needsSetup ? 'Salvar senha e entrar' : 'Entrar'}</span>
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#4338CA]">Painel privado</p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0B1120]">
                  Cadastros recebidos
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void fetchLeads(token)}
                  disabled={loadingLeads}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingLeads ? 'animate-spin' : ''}`} />
                  <span>Atualizar</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredLeads.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Exportar CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-rose-700 bg-white border border-slate-200 hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Total de cadastros</p>
                <p className="mt-1 font-mono tabular-nums text-3xl font-semibold text-[#0B1120]">
                  {leadsData.totalLeads}
                </p>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Teste grátis</p>
                <p className="mt-1 font-mono tabular-nums text-3xl font-semibold text-[#4338CA]">
                  {leadsData.trialLeads}
                </p>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Foram comprar</p>
                <p className="mt-1 font-mono tabular-nums text-3xl font-semibold text-emerald-700">
                  {leadsData.buyLeads}
                </p>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Compras pagas</p>
                <p className="mt-1 font-mono tabular-nums text-3xl font-semibold text-[#0B1120]">
                  {leadsData.paidOrdersCount}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por nome, telefone, e-mail ou licença"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                  />
                </div>

                <div className="flex items-center gap-1.5 text-sm">
                  {(
                    [
                      { id: 'all', label: 'Todos' },
                      { id: 'trial', label: 'Teste grátis' },
                      { id: 'buy', label: 'Comprar' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIntentFilter(item.id)}
                      className={
                        intentFilter === item.id
                          ? 'px-3 py-1.5 rounded-lg font-semibold bg-[#0B1120] text-white cursor-pointer'
                          : 'px-3 py-1.5 rounded-lg font-medium text-slate-600 hover:bg-slate-100 cursor-pointer'
                      }
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {leadsError && (
                <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                  {leadsError}
                </div>
              )}

              {loadingLeads && leadsData.leads.length === 0 ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Carregando cadastros...</span>
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="py-12 px-6 text-center text-sm text-slate-500">
                  Nenhum cadastro encontrado ainda.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-4">Data</th>
                        <th className="py-3 px-4">Nome</th>
                        <th className="py-3 px-4">Telefone</th>
                        <th className="py-3 px-4">E-mail</th>
                        <th className="py-3 px-4">Origem</th>
                        <th className="py-3 px-4">Licença</th>
                        <th className="py-3 px-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLeads.map((lead) => {
                        const waUrl = buildWhatsAppUrl(lead.phone);
                        return (
                          <tr key={lead.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                              {new Date(lead.createdAt).toLocaleString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#0B1120] whitespace-nowrap">
                              {lead.name}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                              {lead.phone}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                              {lead.email || <span className="text-slate-300">—</span>}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={
                                  lead.orderStatus === 'paid'
                                    ? 'text-xs font-semibold text-emerald-700'
                                    : lead.intent === 'buy'
                                    ? 'text-xs font-semibold text-amber-700'
                                    : 'text-xs font-semibold text-[#4338CA]'
                                }
                              >
                                {lead.orderStatus === 'paid'
                                  ? 'Pago'
                                  : lead.orderStatus === 'pending'
                                  ? 'Aguardando pix/pgto'
                                  : lead.intent === 'buy'
                                  ? 'Comprar'
                                  : 'Teste grátis'}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {lead.licenseKey ? (
                                <button
                                  type="button"
                                  onClick={() => void handleCopyLicense(lead.licenseKey!, lead.id)}
                                  title="Copiar chave de licença"
                                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0B1120] hover:text-[#4338CA] cursor-pointer"
                                >
                                  <span>{lead.licenseKey}</span>
                                  {copiedLicenseId === lead.id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  )}
                                </button>
                              ) : (
                                <span className="text-xs text-slate-300">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                {waUrl && (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors"
                                  >
                                    <span>WhatsApp</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                                {!lead.id.startsWith('ORD-') && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteLead(lead.id)}
                                    disabled={deletingId === lead.id}
                                    aria-label={`Excluir cadastro de ${lead.name}`}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
