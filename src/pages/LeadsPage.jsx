import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import LeadsTable from '../components/LeadsTable'

const pageSize = 10

// Função auxiliar para normalizar strings (remove acentos, espaços extras e põe em minúsculas)
function normalizarTexto(texto) {
  if (!texto) return ''
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

// Normaliza e mapeia o valor da prioridade do lead
function extrairPrioridadePadronizada(prioridadeBruta) {
  const norm = normalizarTexto(prioridadeBruta)
  if (!norm) return 'nao_informada'
  if (norm.includes('alta') || norm.includes('high') || norm === 'urgente') return 'alta'
  if (norm.includes('med') || norm.includes('media') || norm.includes('normal')) return 'media'
  if (norm.includes('baix') || norm.includes('low')) return 'baixa'
  return norm
}

// Normaliza a temperatura/classificação do lead
function extrairTemperaturaPadronizada(tempBruta) {
  const norm = normalizarTexto(tempBruta)
  if (!norm) return 'nao_informada'
  if (norm.includes('muito quente')) return 'muito quente'
  if (norm.includes('quente')) return 'quente'
  if (norm.includes('morno')) return 'morno'
  if (norm.includes('frio')) return 'frio'
  return norm
}

function LeadsPage({ leads = [], loading = false }) {
  // Filtros avançados na página de leads
  const [pagina, setPagina] = useState(1)
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('todas')
  const [temperatura, setTemperatura] = useState('todas')
  const [prioridade, setPrioridade] = useState('todas')
  const [apenasHumano, setApenasHumano] = useState(false)
  const [ordenacao, setOrdenacao] = useState('recentes') // 'recentes', 'score_desc', 'score_asc'

  // Métricas de topo específicas da base de leads
  const totalLeads = leads.length

  const leadsQuentes = useMemo(() => {
    return leads.filter((l) => {
      const temp = extrairTemperaturaPadronizada(l.classificacao_lead)
      return temp === 'quente' || temp === 'muito quente'
    }).length
  }, [leads])

  const scoreMedio = useMemo(() => {
    const comScore = leads.filter((l) => typeof l.lead_score === 'number')
    return comScore.length > 0
      ? Math.round(
          comScore.reduce((acc, l) => acc + l.lead_score, 0) / comScore.length
        )
      : 0
  }, [leads])

  const precisamHumano = useMemo(() => {
    return leads.filter((l) => l.precisa_de_humano === true).length
  }, [leads])

  // Categorias únicas existentes na base real
  const categoriasDisponiveis = useMemo(() => {
    const catsMap = new Map()
    leads.forEach((l) => {
      if (l.categoria) {
        const norm = normalizarTexto(l.categoria)
        if (!catsMap.has(norm)) {
          catsMap.set(norm, l.categoria)
        }
      }
    })
    return Array.from(catsMap.entries()).map(([chave, original]) => ({
      chave,
      label: original.charAt(0).toUpperCase() + original.slice(1),
    }))
  }, [leads])

  // Contagem dinâmica de leads por prioridade para mostrar nas opções do select
  const contagemPrioridades = useMemo(() => {
    const counts = { alta: 0, media: 0, baixa: 0 }
    leads.forEach((l) => {
      const p = extrairPrioridadePadronizada(l.prioridade)
      if (counts[p] !== undefined) {
        counts[p]++
      }
    })
    return counts
  }, [leads])

  // Filtragem e ordenação resiliente dos leads
  const leadsFiltrados = useMemo(() => {
    let result = [...leads]

    // 1. Busca textual abrangente (ID, categoria, necessidade, mensagem, prioridade, classificação)
    if (busca.trim()) {
      const termo = normalizarTexto(busca)
      result = result.filter((l) => {
        const idStr = String(l.id || '')
        const cat = normalizarTexto(l.categoria)
        const nec = normalizarTexto(l.necessidade)
        const msg = normalizarTexto(l.mensagem)
        const prox = normalizarTexto(l.proximo_passo)
        const prio = normalizarTexto(l.prioridade)
        const temp = normalizarTexto(l.classificacao_lead)

        return (
          idStr.includes(termo) ||
          cat.includes(termo) ||
          nec.includes(termo) ||
          msg.includes(termo) ||
          prox.includes(termo) ||
          prio.includes(termo) ||
          temp.includes(termo)
        )
      })
    }

    // 2. Filtro de Categoria
    if (categoria !== 'todas') {
      result = result.filter(
        (l) => normalizarTexto(l.categoria) === categoria
      )
    }

    // 3. Filtro de Temperatura
    if (temperatura !== 'todas') {
      result = result.filter(
        (l) => extrairTemperaturaPadronizada(l.classificacao_lead) === temperatura
      )
    }

    // 4. Filtro de Prioridade (Robusto contra acentos, maiúsculas/minúsculas e variações)
    if (prioridade !== 'todas') {
      result = result.filter((l) => {
        const prioridadeLead = extrairPrioridadePadronizada(l.prioridade)
        return prioridadeLead === prioridade
      })
    }

    // 5. Intervenção humana
    if (apenasHumano) {
      result = result.filter((l) => l.precisa_de_humano === true)
    }

    // 6. Ordenação
    if (ordenacao === 'score_desc') {
      result.sort((a, b) => (b.lead_score || 0) - (a.lead_score || 0))
    } else if (ordenacao === 'score_asc') {
      result.sort((a, b) => (a.lead_score || 0) - (b.lead_score || 0))
    } else {
      // Recentes por padrão
      result.sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
    }

    return result
  }, [leads, busca, categoria, temperatura, prioridade, apenasHumano, ordenacao])

  const temFiltroAtivo =
    busca.trim() !== '' ||
    categoria !== 'todas' ||
    temperatura !== 'todas' ||
    prioridade !== 'todas' ||
    apenasHumano

  const limparFiltros = () => {
    setPagina(1)
    setBusca('')
    setCategoria('todas')
    setTemperatura('todas')
    setPrioridade('todas')
    setApenasHumano(false)
  }


  const totalPaginas = Math.max(1, Math.ceil(leadsFiltrados.length / pageSize))
  const paginaAtual = Math.min(pagina, totalPaginas)
  const inicio = (paginaAtual - 1) * pageSize
  const leadsDaPagina = leadsFiltrados.slice(inicio, inicio + pageSize)
  const atualizarRecorte = (setter, value) => {
    setter(value)
    setPagina(1)
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight">Gestão de leads</h1>
        <p className="mt-2 text-sm text-slate-400">Encontre contatos, compare scores e identifique quem precisa de atendimento.</p>
      </header>

      <dl className="dashboard-panel leads-summary" aria-label="Indicadores da base completa" aria-busy={loading}>
        {[
          ['Total da base', totalLeads],
          ['Score médio', scoreMedio],
          ['Quentes e muito quentes', leadsQuentes],
          ['Requerem atendimento', precisamHumano],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{loading ? '…' : value}</dd>
          </div>
        ))}
      </dl>

      <section className="dashboard-panel overflow-hidden" aria-label="Base de leads">
        <div className="leads-toolbar">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Base de leads</h2>
            <p className="text-sm text-slate-400" role="status">{loading ? 'Carregando leads' : `${leadsFiltrados.length} de ${totalLeads} leads`}</p>
          </div>

          <div className="leads-search-row">
            <label className="dashboard-control min-w-0">
              <Search size={16} aria-hidden="true" />
              <input type="search" aria-label="Buscar leads" placeholder="Buscar por ID, categoria ou necessidade" value={busca} onChange={(event) => atualizarRecorte(setBusca, event.target.value)} />
            </label>
            <label className="leads-field">
              Ordenar por
              <select className="dashboard-control" value={ordenacao} onChange={(event) => atualizarRecorte(setOrdenacao, event.target.value)}>
                <option value="recentes">Mais recentes</option>
                <option value="score_desc">Maior score</option>
                <option value="score_asc">Menor score</option>
              </select>
            </label>
          </div>

          <div className="leads-filters">
            <label className="leads-field">
              Categoria
              <select aria-label="Categoria" className="dashboard-control" value={categoria} onChange={(event) => atualizarRecorte(setCategoria, event.target.value)}>
                <option value="todas">Todas</option>
                {categoriasDisponiveis.map(({ chave, label }) => <option key={chave} value={chave}>{label}</option>)}
              </select>
            </label>
            <label className="leads-field">
              Classificação
              <select aria-label="Classificação" className="dashboard-control" value={temperatura} onChange={(event) => atualizarRecorte(setTemperatura, event.target.value)}>
                <option value="todas">Todas</option>
                <option value="muito quente">Muito quente</option>
                <option value="quente">Quente</option>
                <option value="morno">Morno</option>
                <option value="frio">Frio</option>
              </select>
            </label>
            <label className="leads-field">
              Prioridade
              <select aria-label="Prioridade" className="dashboard-control" value={prioridade} onChange={(event) => atualizarRecorte(setPrioridade, event.target.value)}>
                <option value="todas">Todas</option>
                <option value="alta">Alta ({contagemPrioridades.alta})</option>
                <option value="media">Média ({contagemPrioridades.media})</option>
                <option value="baixa">Baixa ({contagemPrioridades.baixa})</option>
              </select>
            </label>
            <label className="dashboard-control leads-human">
              <input type="checkbox" checked={apenasHumano} onChange={(event) => atualizarRecorte(setApenasHumano, event.target.checked)} />
              Requer atendimento humano
            </label>
            {temFiltroAtivo && <button className="ui-control self-end" type="button" onClick={limparFiltros}><X size={14} /> Limpar filtros</button>}
          </div>
        </div>

        <LeadsTable leads={leadsDaPagina} loading={loading} hideInternalSearch workspaceView />

        {!loading && leadsFiltrados.length > 0 && (
          <nav className="leads-pagination" aria-label="Paginação de leads">
            <span>{inicio + 1}–{inicio + leadsDaPagina.length} de {leadsFiltrados.length}</span>
            <div className="flex items-center gap-2">
              <button type="button" className="dashboard-control" aria-label="Página anterior" disabled={paginaAtual === 1} onClick={() => setPagina(paginaAtual - 1)}><ChevronLeft size={16} /></button>
              <span>Página {paginaAtual} de {totalPaginas}</span>
              <button type="button" className="dashboard-control" aria-label="Próxima página" disabled={paginaAtual === totalPaginas} onClick={() => setPagina(paginaAtual + 1)}><ChevronRight size={16} /></button>
            </div>
          </nav>
        )}
      </section>
    </div>
  )
}

export default LeadsPage
