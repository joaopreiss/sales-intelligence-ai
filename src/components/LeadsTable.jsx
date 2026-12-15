import { useEffect, useRef, useState } from 'react'
import {
  X,
  Eye,
  MessageSquare,
  UserRound,
  ArrowRight,
  Flame,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Search,
  Clock,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react'

function LeadsTable({
  leads = [],
  loading = false,
  title = 'Leads Recentes',
  subtitle = 'Pipeline enriquecido em tempo real com qualificação e scoring preditivo de IA.',
  hideInternalSearch = false,
  panelClassName = '',
  workspaceView = false,
  opportunityView = false,
  emptyMessage = '',
}) {
  const [leadSelecionado, setLeadSelecionado] = useState(null)
  const [buscaTabela, setBuscaTabela] = useState('')
  const drawerRef = useRef(null)

  const fecharDetalhes = () => {
    drawerRef.current?.close()
    setLeadSelecionado(null)
  }

  useEffect(() => {
    const drawer = drawerRef.current
    if (drawer && !drawer.open) drawer.showModal()
    return () => drawer?.close()
  }, [leadSelecionado])


  function formatarClassificacao(classificacao) {
    if (!classificacao) return 'Não classificado'
    return classificacao.replace(/\b\w/g, (letra) => letra.toUpperCase())
  }

  function formatarCategoria(categoria) {
    const categorias = {
      automacao: 'Automação',
      software: 'Software',
      consultoria: 'Consultoria',
      outro: 'Outro',
    }
    return categorias[categoria?.toLowerCase()] || categoria || 'Não informado'
  }

  function formatarPrioridade(prioridade) {
    if (!prioridade) return 'Normal'
    return prioridade.charAt(0).toUpperCase() + prioridade.slice(1)
  }

  function formatarData(data) {
    if (!data) return 'Data n/d'
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Estilização sofisticada de Badges de Temperatura com Glow
  const getBadgeStyle = (classificacao = '') => {
    switch (classificacao.toLowerCase()) {
      case 'muito quente':
        return 'border-rose-500/40 bg-rose-500/15 text-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.22)] ring-1 ring-rose-500/25'
      case 'quente':
        return 'border-amber-500/40 bg-amber-500/15 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.18)] ring-1 ring-amber-500/25'
      case 'morno':
        return 'border-yellow-500/35 bg-yellow-500/10 text-yellow-300 ring-1 ring-yellow-500/20'
      case 'frio':
      default:
        return 'border-white/10 bg-white/[0.04] text-slate-400 ring-1 ring-white/5'
    }
  }

  // Estilização para Tags de Prioridade
  const getPriorityStyle = (prioridade = '') => {
    switch (prioridade.toLowerCase()) {
      case 'alta':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20'
      case 'media':
        return 'text-amber-300 bg-amber-500/10 border-amber-500/20'
      case 'baixa':
      default:
        return 'text-slate-400 bg-white/[0.03] border-white/[0.06]'
    }
  }

  // Filtragem local rápida caso o usuário busque na tabela
  const leadsExibidos =
    !hideInternalSearch && buscaTabela.trim()
      ? leads.filter((l) => {
          const termo = buscaTabela.toLowerCase()
          return (
            String(l.id).includes(termo) ||
            l.categoria?.toLowerCase().includes(termo) ||
            l.necessidade?.toLowerCase().includes(termo) ||
            l.mensagem?.toLowerCase().includes(termo) ||
            l.classificacao_lead?.toLowerCase().includes(termo) ||
            l.prioridade?.toLowerCase().includes(termo)
          )
        })
      : leads

  return (
    <>
      <div className={(workspaceView ? opportunityView ? "leads-results opportunity-results" : "leads-results" : panelClassName) || "overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#111622]/95 via-[#0e131d]/95 to-[#090c12] shadow-xl backdrop-blur-xl"}>
        {!workspaceView && <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h3 className="text-base font-bold text-white tracking-tight">
                {title}
              </h3>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-mono font-medium text-slate-300">
                {leads.length} registros
              </span>
            </div>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>

          {/* Quick Table Search */}
          {!hideInternalSearch && (
            <div className="relative flex items-center">
              <Search
                size={14}
                className="absolute left-3 text-slate-500 pointer-events-none"
              />
              <input
                type="text"
                value={buscaTabela}
                onChange={(e) => setBuscaTabela(e.target.value)}
                aria-label="Filtrar leads nesta lista"
                placeholder="Filtrar nesta lista..."
                className="h-8.5 w-full sm:w-56 rounded-xl border border-white/[0.08] bg-white/[0.02] pl-8.5 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-rose-500/40 focus:ring-1 focus:ring-rose-500/30 transition-all"
              />
              {buscaTabela && (
                <button
                  type="button"
                  onClick={() => setBuscaTabela('')}
                  className="absolute right-2.5 text-slate-400 hover:text-white"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          )}
        </div>

        }

        {/* Table View */}
        <div className="overflow-x-auto">
          <table aria-label={opportunityView ? "Oportunidades por score" : workspaceView ? "Leads encontrados" : undefined} className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.06] bg-white/[0.02]">
              <tr className="font-semibold uppercase tracking-wider text-slate-400 text-[10px]">
                <th className="px-6 py-3.5">Lead / Contato</th>
                <th className="px-6 py-3.5">Categoria</th>
                <th className="px-6 py-3.5">{opportunityView ? "Necessidade e próximo passo" : "Necessidade Identificada"}</th>
                <th className="px-6 py-3.5">Prioridade</th>
                <th className="px-6 py-3.5" aria-sort={opportunityView ? "descending" : undefined}>Score Preditivo</th>
                <th className="px-6 py-3.5">Temperatura</th>
                <th className="px-6 py-3.5 text-center">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-14 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2.5">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
                      </span>
                      <span className="font-medium text-slate-300">
                        Sincronizando pipeline comercial...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : leadsExibidos.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-14 text-center text-slate-400">
                    {buscaTabela
                      ? `Nenhum lead encontrado para "${buscaTabela}".`
                      : emptyMessage || (workspaceView ? 'Nenhum lead corresponde aos filtros atuais.' : 'Nenhum lead registrado no momento.')}
                  </td>
                </tr>
              ) : (
                leadsExibidos.map((lead) => {
                  const isMuitoQuente =
                    lead.classificacao_lead?.toLowerCase() === 'muito quente'

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setLeadSelecionado(lead)}
                      className={`group cursor-pointer transition-all duration-150 hover:bg-blue-primary/10 focus-within:bg-blue-primary/10 ${
                        isMuitoQuente ? 'bg-blue-primary/[0.025]' : ''
                      }`}
                    >
                      {/* Coluna 1: Lead ID & Timestamp */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {!workspaceView && <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 font-mono text-xs font-bold text-slate-200 group-hover:border-blue-primary/40 group-hover:bg-blue-primary/10 group-hover:text-blue-200 group-focus-within:border-blue-primary/40 group-focus-within:bg-blue-primary/10 group-focus-within:text-blue-200 transition-colors">
                            #{lead.id}
                          </div>}
                          <div className="min-w-0">
                            {opportunityView ? (
                              <button type="button" className="opportunity-lead" aria-label={`Abrir lead #${lead.id}`} onClick={(event) => {
                                event.stopPropagation()
                                setLeadSelecionado(lead)
                              }}>Lead #{lead.id}</button>
                            ) : (
                              <span className="font-semibold text-slate-100 group-hover:text-white transition-colors">Lead #{lead.id}</span>
                            )}
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5">
                              <Clock size={10} />
                              <span>{formatarData(lead.created_at)}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Coluna 2: Categoria */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-slate-300 font-medium">
                          {formatarCategoria(lead.categoria)}
                        </span>
                      </td>

                      {/* Coluna 3: Necessidade Resumida */}
                      <td className="px-6 py-4 max-w-xs">
                        <p className="truncate text-xs text-slate-300 font-normal">
                          {lead.necessidade || lead.mensagem || (
                            <span className="text-slate-600 italic">Não informada</span>
                          )}
                        </p>
                        {opportunityView && (
                          <p className="opportunity-next">
                            <span>Próximo passo</span>
                            {lead.proximo_passo?.trim() || 'Não registrado'}
                          </p>
                        )}
                      </td>

                      {/* Coluna 4: Prioridade & Requer Humano */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getPriorityStyle(
                              lead.prioridade
                            )}`}
                          >
                            {formatarPrioridade(lead.prioridade)}
                          </span>

                          {lead.precisa_de_humano && (
                            <p className="text-[10px] font-medium text-amber-400/95 flex items-center gap-1">
                              <AlertCircle size={10} className="shrink-0" />
                              Requer humano
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Coluna 5: Score Preditivo & Barra */}
                      <td className="px-6 py-4 font-semibold tabular-nums text-white">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 text-sm font-bold">
                            {lead.lead_score ?? '—'}
                          </span>
                          {typeof lead.lead_score === 'number' && (
                            <div className="w-16 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  lead.lead_score >= 70
                                    ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                                    : lead.lead_score >= 40
                                    ? 'bg-amber-400'
                                    : 'bg-slate-500'
                                }`}
                                style={{ width: `${Math.min(lead.lead_score, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Coluna 6: Temperatura */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getBadgeStyle(
                            lead.classificacao_lead
                          )}`}
                        >
                          {isMuitoQuente && (
                            <Flame size={12} className="text-rose-400" />
                          )}
                          {formatarClassificacao(lead.classificacao_lead)}
                        </span>
                      </td>

                      {/* Coluna 7: Ação */}
                      <td className="px-6 py-4 text-center">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            setLeadSelecionado(lead)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-all hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                        >
                          <Eye size={13} />
                          <span>Inspecionar</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {leadSelecionado && (
        <dialog
          ref={drawerRef}
          aria-labelledby="lead-detail-title"
          className={workspaceView ? 'lead-detail lead-drawer' : 'lead-detail lead-detail--centered'}
          onCancel={(event) => {
            event.preventDefault()
            fecharDetalhes()
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) fecharDetalhes()
          }}
        >
          <article>
            <header className="lead-detail-header">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
                  <span className="inline-flex items-center gap-2 font-medium text-cyan-300"><Sparkles size={15} aria-hidden="true" /> Análise preditiva</span>
                  <span>· Lead #{leadSelecionado.id}</span>
                </p>
                <h2 id="lead-detail-title" className="mt-2 text-xl font-semibold">Detalhes do lead</h2>
              </div>
              <button type="button" className="ui-control settings-close" aria-label="Fechar detalhes" onClick={fecharDetalhes}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div className="lead-detail-body">
              <dl className="lead-detail-metrics">
                <div>
                  <dt>Score de conversão</dt>
                  <dd className="tabular-nums">{leadSelecionado.lead_score ?? '—'} <span>/ 100</span></dd>
                </div>
                <div>
                  <dt>Prioridade</dt>
                  <dd className="capitalize">{formatarPrioridade(leadSelecionado.prioridade)}</dd>
                </div>
                <div>
                  <dt>Temperatura</dt>
                  <dd>{formatarClassificacao(leadSelecionado.classificacao_lead)}</dd>
                </div>
              </dl>

              <section className="lead-detail-section">
                <h3><MessageSquare size={16} aria-hidden="true" /> Mensagem original</h3>
                <p>{leadSelecionado.mensagem?.trim() || 'Nenhuma mensagem registrada.'}</p>
              </section>

              <section className="lead-detail-section">
                <h3><UserRound size={16} aria-hidden="true" /> Necessidade do lead</h3>
                <p>{leadSelecionado.necessidade?.trim() || 'Não informada.'}</p>
              </section>

              <section className="lead-detail-section intelligence-action">
                <h3><ArrowRight size={16} aria-hidden="true" /> Próxima ação sugerida pela IA</h3>
                <p>{leadSelecionado.proximo_passo?.trim() || 'Nenhum próximo passo registrado.'}</p>
              </section>

              <div className="lead-detail-attention">
                <h3 className="text-sm font-semibold">Atendimento humano</h3>
                {leadSelecionado.precisa_de_humano ? (
                  <span className="flex items-center gap-2 text-sm font-medium text-amber-200"><AlertCircle size={16} aria-hidden="true" /> Ação necessária</span>
                ) : (
                  <span className="flex items-center gap-2 text-sm font-medium text-blue-success"><CheckCircle2 size={16} aria-hidden="true" /> Sem intervenção indicada</span>
                )}
              </div>
            </div>

            <footer className="lead-detail-footer">
              <p className="text-xs text-slate-400">
                {formatarCategoria(leadSelecionado.categoria)}
                {leadSelecionado.created_at && ` · ${new Date(leadSelecionado.created_at).toLocaleString('pt-BR')}`}
              </p>
              <button type="button" className="dashboard-control" onClick={fecharDetalhes}>Concluir visualização</button>
            </footer>
          </article>
        </dialog>
      )}
    </>
  )
}

export default LeadsTable
