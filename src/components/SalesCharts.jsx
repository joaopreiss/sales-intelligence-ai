import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

const CATEGORY_COLORS = ['#3b82f6', '#22d3ee', '#818cf8', '#8ba9d1', '#387b9d', '#c4b5fd']

// Custom Tooltip minimalista no estilo dark mode premium
function CustomBarTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0c1017]/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-xl">
        <p className="font-semibold text-white">{label}</p>
        <p className="mt-1 text-cyan-300">
          <span className="font-bold tabular-nums">{payload[0].value}</span> leads ({payload[0].payload.percentual ?? 0}%)
        </p>
      </div>
    )
  }
  return null
}

function CustomPieTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0c1017]/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-xl">
        <p className="font-semibold text-white">{payload[0].name}</p>
        <p className="mt-1 text-slate-300">
          Volume: <span className="font-bold text-white tabular-nums">{payload[0].value}</span> leads ({payload[0].payload.percentual ?? 0}%)
        </p>
      </div>
    )
  }
  return null
}

function SalesCharts({ leads = [], loading = false }) {
  const totalLeads = leads.length

  // Agrupa os leads por classificação
  const classificacoesBase = [
    { name: 'Frio', chave: 'frio', fill: '#8091a9' },
    { name: 'Morno', chave: 'morno', fill: '#7db4fc' },
    { name: 'Quente', chave: 'quente', fill: '#3b82f6' },
    { name: 'Muito quente', chave: 'muito quente', fill: '#22d3ee' },
  ]

  const classificacoes = classificacoesBase.map((item) => {
    const qtd = leads.filter(
      (l) => l.classificacao_lead?.toLowerCase() === item.chave
    ).length
    const perc = totalLeads > 0 ? Math.round((qtd / totalLeads) * 100) : 0
    return {
      name: item.name,
      quantidade: qtd,
      percentual: perc,
      fill: item.fill,
    }
  })

  // Agrupa os leads por categoria
  const categoriasMap = {}
  leads.forEach((lead) => {
    const rawCat = lead.categoria || 'Não informado'
    const catFormatada =
      rawCat.charAt(0).toUpperCase() + rawCat.slice(1).toLowerCase()
    categoriasMap[catFormatada] = (categoriasMap[catFormatada] || 0) + 1
  })

  const categorias = Object.entries(categoriasMap).map(([name, value]) => ({
    name,
    value,
    percentual: totalLeads > 0 ? Math.round((value / totalLeads) * 100) : 0,
  }))

  return (
    <div className="dashboard-charts grid gap-4">
      {/* Gráfico de Classificação / Temperatura */}
      <section className="dashboard-panel min-w-0 p-4 sm:p-5">

        <h2 className="text-base font-semibold">Classificação dos leads</h2>
        <p className="mt-1 text-sm text-slate-400">Distribuição por temperatura comercial</p>

        {/* Chart View */}
        <div className="mt-4 h-52">
          {leads.length === 0 ? (
            <p role="status" className="grid h-full place-items-center text-sm text-slate-400">
              {loading ? 'Carregando dados' : 'Nenhum lead neste recorte'}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classificacoes} margin={{ top: 12, right: 10, left: -22, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255, 255, 255, 0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={6}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  dx={-4}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.025)' }} />
                <Bar
                  isAnimationActive={false}
                  dataKey="quantidade"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={48}
                >
                  {classificacoes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Legend stats footer */}
        <div className="mt-4 pt-3 border-t border-white/[0.04] grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
          {classificacoes.map((c) => (
            <div key={c.name} className="space-y-0.5">
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.fill }} />
                <span className="truncate">{c.name}</span>
              </div>
              <p className="text-xs font-bold text-white tabular-nums">
                {c.quantidade} <span className="text-[10px] text-slate-500 font-normal">({c.percentual}%)</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Gráfico de Categorias / Demandas */}
      <section className="dashboard-panel min-w-0 p-4 sm:p-5">

        <h2 className="text-base font-semibold">Categorias de demanda</h2>
        <p className="mt-1 text-sm text-slate-400">Participação no total de leads</p>

        {/* Chart View */}
        <div className="mt-4 h-52">
          {leads.length === 0 ? (
            <p role="status" className="grid h-full place-items-center text-sm text-slate-400">
              {loading ? 'Carregando dados' : 'Nenhum lead neste recorte'}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={categorias}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  innerRadius={49}
                  outerRadius={72}
                  paddingAngle={4}
                  stroke="rgba(9, 12, 18, 0.9)"
                  strokeWidth={2}
                >
                  {categorias.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => (
                    <span className="text-xs font-medium text-slate-300">{value}</span>
                  )}
                  iconType="circle"
                  iconSize={7}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Footer info */}
        <div className="mt-4 pt-3 border-t border-white/[0.04] flex items-center justify-between text-[11px] text-slate-400">
          <span>{categorias.length} categorias identificadas</span>
        </div>
      </section>
    </div>
  )
}

export default SalesCharts
