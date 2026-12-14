import { useState, useMemo, useRef } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, BrainCircuit, Search, X } from 'lucide-react'

function IntelligencePage({
  leads = [],
  loading = false,
  insights = [],
  loadingInsights = false,
}) {
  const [analiseId, setAnaliseId] = useState(null)
  const painelRef = useRef(null)
  const itemAtivoRef = useRef(null)
  const [busca, setBusca] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('todas')
  const [apenasOportunidades, setApenasOportunidades] = useState(false)

  const totalLeads = leads.length

  // Categorias agregadas
  const categorias = useMemo(() => {
    return leads.reduce((acc, lead) => {
      const categoria = lead.categoria || 'Não informado'
      acc[categoria] = (acc[categoria] || 0) + 1
      return acc
    }, {})
  }, [leads])

  // Normaliza as prioridades para evitar duplicidade por capitalização
  const normalizarPrioridade = (valor) => {
    const prioridade = String(valor || 'não informada')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')

    const prioridadesPadronizadas = {
      alta: 'alta',
      media: 'media',
      baixa: 'baixa',
      'nao informada': 'nao informada',
    }

    return prioridadesPadronizadas[prioridade] || prioridade
  }

  // Prioridades agregadas
  const prioridades = useMemo(() => {
    return leads.reduce((acc, lead) => {
      const prioridade = normalizarPrioridade(lead.prioridade)

      acc[prioridade] = (acc[prioridade] || 0) + 1

      return acc
    }, {})
  }, [leads])

  const leadsQuentes = useMemo(() => {
    return leads.filter((lead) =>
      ['quente', 'muito quente'].includes(
        lead.classificacao_lead?.toLowerCase()
      )
    ).length
  }, [leads])

  const percentualQuentes =
    totalLeads > 0 ? Math.round((leadsQuentes / totalLeads) * 100) : 0

  const categoriaPrincipal = useMemo(() => {
    const sorted = Object.entries(categorias).sort((a, b) => b[1] - a[1])
    return sorted.length > 0 ? sorted[0] : null
  }, [categorias])

  // Relaciona os insights aos respectivos leads e extrai metadados enriquecidos
  const insightsComLead = useMemo(() => {
    return insights.map((insight) => {
      const leadAssociado = leads.find(
        (lead) => String(lead.id) === String(insight.lead_id)
      )
      return {
        ...insight,
        lead: leadAssociado,
      }
    })
  }, [insights, leads])

  // Filtros aplicados no feed de inteligência
  const insightsFiltrados = useMemo(() => {
    let result = [...insightsComLead]

    if (busca.trim()) {
      const termo = busca.toLowerCase()
      result = result.filter((item) => {
        const idLead = String(item.lead_id || '')
        const ins = (item.insight || '').toLowerCase()
        const op = (item.oportunidade || '').toLowerCase()
        const ac = (item.acao_recomendada || '').toLowerCase()
        const cat = (item.lead?.categoria || '').toLowerCase()
        return (
          idLead.includes(termo) ||
          ins.includes(termo) ||
          op.includes(termo) ||
          ac.includes(termo) ||
          cat.includes(termo)
        )
      })
    }

    if (filtroCategoria !== 'todas') {
      result = result.filter(
        (item) => item.lead?.categoria?.toLowerCase() === filtroCategoria
      )
    }

    if (apenasOportunidades) {
      result = result.filter((item) => Boolean(item.oportunidade))
    }

    return result
  }, [insightsComLead, busca, filtroCategoria, apenasOportunidades])

  const formatarCategoria = (categoria) => {
    const nomes = {
      automacao: 'Automação',
      software: 'Software',
      consultoria: 'Consultoria',
      outro: 'Outro',
    }
    return nomes[categoria?.toLowerCase()] || categoria || 'Geral'
  }

  const formatarPrioridade = (prioridade) => {
    const nomes = {
      alta: 'Alta',
      media: 'Média',
      baixa: 'Baixa',
      'nao informada': 'Não informada',
    }

    const prioridadeNormalizada = normalizarPrioridade(prioridade)

    return nomes[prioridadeNormalizada] || prioridade
  }

  const formatarData = (data) => {
    if (!data) return 'Data não disponível'
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const temFiltroAtivo =
    busca.trim() !== '' || filtroCategoria !== 'todas' || apenasOportunidades


  const analise = insightsFiltrados.find((item) => item.id === analiseId) ?? insightsFiltrados[0]
  const lead = analise?.lead
  const abrirAnalise = (item) => {
    setAnaliseId(item.id)
    if (window.matchMedia('(max-width: 767px)').matches) {
      painelRef.current?.focus()
    }
  }

  const limparFiltros = () => {
    setBusca('')
    setFiltroCategoria('todas')
    setApenasOportunidades(false)
  }

  const metricas = [
    ['Análises registradas', loadingInsights ? '…' : insights.length],
    ['Leads na base', loading ? '…' : totalLeads],
    ['Quentes e muito quentes', loading ? '…' : `${leadsQuentes} (${percentualQuentes}%)`],
    ['Demanda mais frequente', loading ? '…' : categoriaPrincipal ? formatarCategoria(categoriaPrincipal[0]) : '—'],
  ]

  return (
    <div className="intelligence-view mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight">Inteligência comercial</h1>
        <p className="mt-2 text-sm text-slate-400">Revise diagnósticos, oportunidades e ações sugeridas pela IA para cada lead.</p>
      </header>

      <dl className="dashboard-panel leads-summary" aria-label="Indicadores da base" aria-busy={loading || loadingInsights}>
        {metricas.map(([label, valor]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>

      <section className="dashboard-panel" aria-labelledby="analises-titulo">
        <div className="intelligence-toolbar">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="analises-titulo" className="text-base font-semibold">Histórico de análises</h2>
            <span role="status" className="text-sm text-slate-400">
              {loadingInsights ? 'Carregando análises' : `${insightsFiltrados.length} de ${insights.length} análises`}
            </span>
          </div>
          <div className="intelligence-filters">
            <label className="dashboard-control min-w-0">
              <Search size={16} aria-hidden="true" />
              <input type="search" aria-label="Buscar análises" placeholder="Buscar por lead, diagnóstico ou ação" value={busca} onChange={(event) => setBusca(event.target.value)} />
            </label>
            <select aria-label="Categoria" className="dashboard-control" value={filtroCategoria} onChange={(event) => setFiltroCategoria(event.target.value)}>
              <option value="todas">Todas as categorias</option>
              {Object.keys(categorias).map((categoria) => <option key={categoria} value={categoria.toLowerCase()}>{formatarCategoria(categoria)}</option>)}
            </select>
            <label className="dashboard-control">
              <input type="checkbox" checked={apenasOportunidades} onChange={(event) => setApenasOportunidades(event.target.checked)} />
              Só com oportunidade
            </label>
            {temFiltroAtivo && <button type="button" className="ui-control" onClick={limparFiltros}><X size={14} /> Limpar filtros</button>}
          </div>
        </div>

        {loadingInsights || !analise ? (
          <p className="border-t border-blue-border px-5 py-12 text-center text-sm text-slate-400">
            {loadingInsights ? 'Carregando análises…' : temFiltroAtivo ? 'Nenhuma análise corresponde aos filtros atuais.' : 'Nenhuma análise registrada.'}
          </p>
        ) : (
          <div className="intelligence-review">
            <ul className="intelligence-list" aria-label="Análises encontradas">
              {insightsFiltrados.map((item) => (
                <li key={item.id}>
                  <button type="button" ref={item.id === analise.id ? itemAtivoRef : undefined} aria-pressed={item.id === analise.id} aria-controls="analise-atual" onClick={() => abrirAnalise(item)}>
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <strong>Lead #{item.lead_id}</strong>
                      <span className="text-xs text-slate-400">{formatarData(item.created_at)}</span>
                    </span>
                    <span className="block text-xs text-slate-400">{formatarCategoria(item.lead?.categoria)}{item.lead?.prioridade && ` · Prioridade ${formatarPrioridade(item.lead.prioridade)}`}</span>
                    <span className="line-clamp-2 text-sm leading-snug text-slate-300">{item.insight || 'Diagnóstico não registrado'}</span>
                  </button>
                </li>
              ))}
            </ul>

            <article id="analise-atual" tabIndex={-1} ref={painelRef} aria-labelledby="analise-titulo" className="intelligence-detail">
              <button type="button" className="ui-control intelligence-back" onClick={() => itemAtivoRef.current?.focus()} hidden={!analiseId}><ArrowLeft size={14} /> Voltar à análise na lista</button>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-medium text-cyan-300"><BrainCircuit size={16} /> Análise da IA</span>
                <span className="text-xs text-slate-400">{formatarData(analise.created_at)}</span>
              </div>
              <h3 id="analise-titulo" className="mt-2 text-xl font-semibold">Lead #{analise.lead_id}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="dashboard-chip">{formatarCategoria(lead?.categoria)}</span>
                {lead?.classificacao_lead && <span className="dashboard-chip capitalize">{lead.classificacao_lead}</span>}
                {typeof lead?.lead_score === 'number' && <span className="dashboard-chip tabular-nums">Score {lead.lead_score}/100</span>}
                {lead?.precisa_de_humano && <span className="rounded-lg bg-amber-400/10 px-2 py-1 text-amber-200">Requer atendimento humano</span>}
              </div>

              <div className="intelligence-sections">
                <section>
                  <h4>Diagnóstico</h4>
                  <p>{analise.insight || 'Diagnóstico não registrado.'}</p>
                </section>
                <section>
                  <h4>Oportunidade comercial</h4>
                  <p>{analise.oportunidade || 'Nenhuma oportunidade registrada.'}</p>
                </section>
                <section className="intelligence-action">
                  <h4><ArrowRight size={16} aria-hidden="true" /> Próxima ação sugerida</h4>
                  <p>{analise.acao_recomendada || 'Nenhuma ação específica registrada.'}</p>
                </section>
                {lead?.mensagem?.trim() && (
                  <details>
                    <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-300"><ArrowDown size={14} /> Mensagem original do lead</summary>
                    <p className="mt-2">{lead.mensagem}</p>
                  </details>
                )}
              </div>
            </article>
          </div>
        )}
      </section>

      <div className="intelligence-context">
        <section className="dashboard-panel p-4 sm:p-5" aria-labelledby="demandas-titulo">
          <h2 id="demandas-titulo" className="text-base font-semibold">Demandas na base</h2>
          {loading || !totalLeads ? <p className="mt-3 text-sm text-slate-400">{loading ? 'Carregando demandas…' : 'Nenhuma demanda registrada.'}</p> : (
            <ul className="mt-4 space-y-3">
              {Object.entries(categorias).sort((a, b) => b[1] - a[1]).map(([categoria, qtd]) => {
                const percentual = Math.round(qtd / totalLeads * 100)
                return <li key={categoria} className="space-y-2">
                  <div className="flex justify-between gap-2 text-sm"><span>{formatarCategoria(categoria)}</span><span className="tabular-nums text-slate-400">{qtd} · {percentual}%</span></div>
                  <div className="h-1.5 rounded-full bg-blue-elevated" aria-hidden="true"><div className="h-full rounded-full bg-blue-primary" style={{ width: `${percentual}%` }} /></div>
                </li>
              })}
            </ul>
          )}
        </section>
        <section className="dashboard-panel p-4 sm:p-5" aria-labelledby="prioridades-titulo">
          <h2 id="prioridades-titulo" className="text-base font-semibold">Prioridade dos leads</h2>
          {loading || !totalLeads ? <p className="mt-3 text-sm text-slate-400">{loading ? 'Carregando prioridades…' : 'Nenhuma prioridade registrada.'}</p> : (
            <dl className="mt-3 divide-y divide-blue-border">
              {Object.entries(prioridades).map(([prioridade, qtd]) => (
                <div key={prioridade} className="flex justify-between gap-2 py-2 text-sm">
                  <dt>{formatarPrioridade(prioridade)}</dt>
                  <dd className="tabular-nums text-slate-400">{qtd} leads</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
    </div>
  )
}

export default IntelligencePage
