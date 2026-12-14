import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarDays, ChevronDown } from 'lucide-react'

const classificacoes = [
  { nome: 'Frio', chave: 'frio', fill: '#8091a9' },
  { nome: 'Morno', chave: 'morno', fill: '#7db4fc' },
  { nome: 'Quente', chave: 'quente', fill: '#3b82f6' },
  { nome: 'Muito quente', chave: 'muito quente', fill: '#22d3ee' },
]

const formatosDia = {
  curto: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }),
  longo: new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }),
}

function agruparPorDia(leads, dias, hoje) {
  const totais = new Map()
  for (const { created_at } of leads) {
    if (!created_at) continue
    const data = new Date(created_at)
    if (Number.isNaN(data.getTime())) continue
    const chave = data.toDateString()
    totais.set(chave, (totais.get(chave) ?? 0) + 1)
  }

  return Array.from({ length: dias }, (_, index) => {
    const data = new Date(hoje)
    data.setDate(hoje.getDate() - (dias - 1 - index))
    return {
      dia: formatosDia.curto.format(data),
      dataCompleta: formatosDia.longo.format(data),
      leads: totais.get(data.toDateString()) ?? 0,
    }
  })
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const [item] = payload
  return (
    <div className="dashboard-panel px-3 py-2 text-sm shadow-lg">
      <p className="font-medium">{item.payload.dataCompleta ?? label}</p>
      <p className="text-slate-300"><span className="tabular-nums text-cyan-200">{item.value}</span> {item.value === 1 ? 'lead' : 'leads'}</p>
    </div>
  )
}

function ChartStatus({ children }) {
  return <p role="status" className="grid min-h-48 place-items-center text-sm text-slate-400">{children}</p>
}

export default function PerformancePage({ leads = [], loading = false }) {
  const [dias, setDias] = useState(7)
  const [hoje] = useState(() => new Date())
  const dadosDiarios = agruparPorDia(leads, dias, hoje)
  const totalPeriodo = dadosDiarios.reduce((soma, dia) => soma + dia.leads, 0)

  const totalLeads = leads.length
  const leadsComScore = leads.filter((lead) => typeof lead.lead_score === 'number')
  const scoreMedio = leadsComScore.length
    ? Math.round(leadsComScore.reduce((soma, lead) => soma + lead.lead_score, 0) / leadsComScore.length)
    : 0
  const dadosClassificacao = classificacoes.map(({ nome, chave, fill }) => ({
    classificacao: nome,
    quantidade: leads.filter((lead) => lead.classificacao_lead?.toLowerCase() === chave).length,
    fill,
  }))
  const leadsQuentes = dadosClassificacao[2].quantidade + dadosClassificacao[3].quantidade
  const percentualQuentes = totalLeads ? Math.round(leadsQuentes / totalLeads * 100) : 0

  const metricas = [
    ['Total de leads', totalLeads],
    ['Score médio', scoreMedio],
    ['Quentes e muito quentes', `${leadsQuentes} (${percentualQuentes}%)`],
    ['Leads com score', leadsComScore.length],
  ]

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight">Desempenho comercial</h1>
        <p className="mt-2 text-sm text-slate-400">Acompanhe a entrada de leads e a distribuição por classificação na base.</p>
      </header>

      <section aria-labelledby="performance-base">
        <h2 id="performance-base" className="mb-2 text-sm font-medium text-slate-300">Indicadores da base completa</h2>
        <dl className="dashboard-panel leads-summary" aria-busy={loading}>
          {metricas.map(([label, valor]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{loading ? '…' : valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="performance-charts">
        <section className="dashboard-panel min-w-0 p-4 sm:p-5" aria-labelledby="performance-entrada">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="performance-entrada" className="text-base font-semibold">Entrada de leads</h2>
              <p className="mt-1 text-sm text-slate-400">Novos leads por dia de cadastro</p>
            </div>
            <label className="dashboard-control">
              <CalendarDays size={16} aria-hidden="true" />
              <select aria-label="Período do gráfico de entrada" value={dias} onChange={(event) => setDias(Number(event.target.value))}>
                <option value={7}>Últimos 7 dias</option>
                <option value={14}>Últimos 14 dias</option>
                <option value={30}>Últimos 30 dias</option>
              </select>
            </label>
          </div>
          <div className="my-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <strong className="text-3xl font-semibold tabular-nums">{loading ? '…' : totalPeriodo}</strong>
            <span className="text-sm text-slate-400">no período · {dadosDiarios[0].dia} a {dadosDiarios.at(-1).dia}</span>
          </div>

          {loading ? <ChartStatus>Carregando entradas…</ChartStatus> : <>
            <div className="performance-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dadosDiarios} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="#263449" vertical={false} />
                  <XAxis dataKey="dia" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} minTickGap={24} tickMargin={8} />
                  <YAxis width={26} stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} domain={[0, (max) => Math.max(2, max)]} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="linear" dataKey="leads" name="Leads" stroke="#60a5fa" fill="#3b82f6" fillOpacity={0.18} strokeWidth={2} isAnimationActive={false} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {!totalPeriodo && <p className="mb-2 text-sm text-slate-400">Nenhum lead cadastrado neste período.</p>}
            <details className="performance-data">
              <summary><ChevronDown size={15} aria-hidden="true" /> Ver dados por dia</summary>
              <table className="mt-2 w-full text-left text-sm tabular-nums">
                <thead><tr><th scope="col">Data de cadastro</th><th scope="col" className="text-right">Leads</th></tr></thead>
                <tbody>{dadosDiarios.map(({ dia, dataCompleta, leads: quantidade }) => (
                  <tr key={dia}><td>{dataCompleta}</td><td className="text-right">{quantidade}</td></tr>
                ))}</tbody>
              </table>
            </details>
          </>}
        </section>

        <section className="dashboard-panel min-w-0 p-4 sm:p-5" aria-labelledby="performance-classificacao">
          <h2 id="performance-classificacao" className="text-base font-semibold">Classificação dos leads</h2>
          <p className="mt-1 text-sm text-slate-400">Base completa · volume por temperatura</p>
          {loading || !totalLeads ? <ChartStatus>{loading ? 'Carregando classificações…' : 'Nenhum lead na base.'}</ChartStatus> : <>
            <div className="performance-distribution">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={dadosClassificacao} margin={{ top: 4, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="#263449" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} domain={[0, (max) => Math.max(2, max)]} />
                  <YAxis type="category" dataKey="classificacao" stroke="#94a3b8" fontSize={11} width={82} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#1e293b' }} />
                  <Bar dataKey="quantidade" name="Leads" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false}>
                    {dadosClassificacao.map(({ classificacao, fill }) => <Cell key={classificacao} fill={fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <dl className="performance-legend">
              {dadosClassificacao.map(({ classificacao, quantidade, fill }) => (
                <div key={classificacao}>
                  <dt><span aria-hidden="true" style={{ backgroundColor: fill }} />{classificacao}</dt>
                  <dd>{quantidade}</dd>
                </div>
              ))}
            </dl>
          </>}
        </section>
      </div>
    </div>
  )
}
