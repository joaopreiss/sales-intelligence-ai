import { useState, useMemo, useRef, useEffect } from 'react'

import {
  Users,
  Flame,
  Headset,
  Target,
  Filter,
  Calendar,
  X,
} from 'lucide-react'

import LeadsTable from '../components/LeadsTable'
import SalesCharts from '../components/SalesCharts'

// Períodos disponíveis
const periodosDisponiveis = [
  { id: '7d', label: 'Últimos 7 dias', dias: 7 },
  { id: '30d', label: 'Últimos 30 dias', dias: 30 },
  { id: '90d', label: 'Últimos 90 dias', dias: 90 },
  { id: 'all', label: 'Todo o período', dias: null },
]

// Normalização de texto
const normalizarTexto = (valor) => {
  return String(valor ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// Conversão segura de score
const converterScore = (valor) => {
  if (valor === null || valor === undefined || valor === '') {
    return null
  }

  const score = Number(valor)

  return Number.isFinite(score) ? score : null
}

function DashboardPage({ leads = [], loading = false }) {
  // Estados dos filtros
  const [periodo, setPeriodo] = useState('30d')
  const [showFilterMenu, setShowFilterMenu] = useState(false)
  const [categoriaFilter, setCategoriaFilter] = useState('todas')
  const [apenasQuentes, setApenasQuentes] = useState(false)
  const [apenasHumano, setApenasHumano] = useState(false)

  const filterRef = useRef(null)

  // Fecha menus ao clicar fora
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target)
      ) {
        setShowFilterMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const categoriasDisponiveis = useMemo(() => {
    const categorias = new Set()

    leads.forEach((lead) => {
      if (lead.categoria) {
        categorias.add(normalizarTexto(lead.categoria))
      }
    })

    return Array.from(categorias).sort()
  }, [leads])

  // Filtragem combinada
  const leadsFiltrados = useMemo(() => {
    let result = [...leads]

    // 1. Filtro de período
    const configPeriodo = periodosDisponiveis.find(
      (p) => p.id === periodo
    )

    if (configPeriodo && configPeriodo.dias !== null) {
      const dataLimite = new Date()

      dataLimite.setDate(
        dataLimite.getDate() - configPeriodo.dias
      )

      result = result.filter((lead) => {
        if (!lead.created_at) return false

        const dataLead = new Date(lead.created_at)

        if (Number.isNaN(dataLead.getTime())) {
          return false
        }

        return dataLead >= dataLimite
      })
    }

    // 2. Filtro de categoria
    if (categoriaFilter !== 'todas') {
      result = result.filter(
        (lead) =>
          normalizarTexto(lead.categoria) === categoriaFilter
      )
    }

    // 3. Filtro de leads quentes
    if (apenasQuentes) {
      result = result.filter((lead) => {
        const classificacao = normalizarTexto(
          lead.classificacao_lead
        )

        return ['quente', 'muito quente'].includes(
          classificacao
        )
      })
    }

    // 4. Filtro de intervenção humana
    if (apenasHumano) {
      result = result.filter(
        (lead) => lead.precisa_de_humano === true
      )
    }

    return result
  }, [
    leads,
    periodo,
    categoriaFilter,
    apenasQuentes,
    apenasHumano,
  ])

  // Métricas principais
  const totalLeads = leadsFiltrados.length

  // Scores válidos
  const leadsComScore = leadsFiltrados
    .map((lead) => converterScore(lead.lead_score))
    .filter((score) => score !== null)

  // Score médio
  const scoreMedio =
    leadsComScore.length > 0
      ? Math.round(
          leadsComScore.reduce(
            (total, score) => total + score,
            0
          ) / leadsComScore.length
        )
      : 0

  // Leads muito quentes
  const leadsMuitoQuentes = leadsFiltrados.filter(
    (lead) =>
      normalizarTexto(lead.classificacao_lead) ===
      'muito quente'
  ).length

  const percentualQuentes =
    totalLeads > 0
      ? Math.round(
          (leadsMuitoQuentes / totalLeads) * 100
        )
      : 0

  // Atendimentos humanos
  const atendimentosHumanos = leadsFiltrados.filter(
    (lead) => lead.precisa_de_humano === true
  ).length

  const percentualHumano =
    totalLeads > 0
      ? Math.round(
          (atendimentosHumanos / totalLeads) * 100
        )
      : 0

  // Verificação de filtros ativos
  const temFiltroAtivo =
    categoriaFilter !== 'todas' ||
    apenasQuentes ||
    apenasHumano

  // Limpar filtros táticos
  const limparFiltros = () => {
    setCategoriaFilter('todas')
    setApenasQuentes(false)
    setApenasHumano(false)
  }


  const metrics = [
    { label: 'Leads recebidos', value: totalLeads, detail: 'No período selecionado', icon: Users },
    { label: 'Score médio', value: scoreMedio, detail: 'Meta de referência: 65 pts', icon: Target },
    { label: 'Leads muito quentes', value: leadsMuitoQuentes, detail: `${percentualQuentes}% dos leads no recorte`, icon: Flame },
    { label: 'Requerem atendimento', value: atendimentosHumanos, detail: `${percentualHumano}% precisam de intervenção humana`, icon: Headset },
  ]

  return (
    <div className="dashboard-view mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight">Visão geral comercial</h1>
          <p className="mt-2 text-sm text-slate-400">Acompanhe os leads recebidos, a qualificação e a necessidade de atendimento.</p>
        </div>

        <div className="flex min-w-0 flex-wrap gap-2">
          <label className="dashboard-control">
            <Calendar size={16} aria-hidden="true" />
            <select aria-label="Período" value={periodo} onChange={(event) => setPeriodo(event.target.value)}>
              {periodosDisponiveis.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <div ref={filterRef} className="dashboard-filter" onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setShowFilterMenu(false)
              filterRef.current?.querySelector('button')?.focus()
            }
          }}>
            <button type="button" className="dashboard-control" aria-expanded={showFilterMenu} aria-controls="dashboard-filters" onClick={() => setShowFilterMenu(!showFilterMenu)}>
              <Filter size={16} aria-hidden="true" /> Filtros
              {temFiltroAtivo && <span className="size-2 rounded-full bg-blue-primary" aria-label="Filtros ativos" />}
            </button>

            <div id="dashboard-filters" className="dashboard-filter-panel" hidden={!showFilterMenu}>
              <label className="grid gap-2">
                Categoria
                <select aria-label="Categoria" className="dashboard-control" value={categoriaFilter} onChange={(event) => setCategoriaFilter(event.target.value)}>
                  <option value="todas">Todas as categorias</option>
                  {categoriasDisponiveis.map((cat) => <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>)}
                </select>
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={apenasQuentes} onChange={(event) => setApenasQuentes(event.target.checked)} />
                Apenas leads quentes
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={apenasHumano} onChange={(event) => setApenasHumano(event.target.checked)} />
                Requerem atendimento humano
              </label>
            </div>
          </div>
        </div>
      </header>

      {temFiltroAtivo && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
          <span role="status">{leadsFiltrados.length} leads no recorte</span>
          {categoriaFilter !== 'todas' && <span className="dashboard-chip">{categoriaFilter}</span>}
          {apenasQuentes && <span className="dashboard-chip">Quentes e muito quentes</span>}
          {apenasHumano && <span className="dashboard-chip">Atendimento humano</span>}
          <button type="button" className="dashboard-control" onClick={limparFiltros}><X size={14} /> Limpar filtros</button>
        </div>
      )}

      <dl className="dashboard-metrics dashboard-panel" aria-label="Indicadores do período" aria-busy={loading}>
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <div key={label}>
            <dt><Icon size={16} aria-hidden="true" />{label}</dt>
            <dd>{loading ? '…' : value}<span>{loading ? 'Carregando indicador' : detail}</span></dd>
          </div>
        ))}
      </dl>

      <SalesCharts leads={leadsFiltrados} loading={loading} />

      <section aria-label="Atividade recente">
        <LeadsTable leads={leadsFiltrados} loading={loading} title="Leads recentes" subtitle="Inspecione os contatos no recorte selecionado." panelClassName="dashboard-panel overflow-hidden" />
      </section>
    </div>
  )
}

export default DashboardPage
