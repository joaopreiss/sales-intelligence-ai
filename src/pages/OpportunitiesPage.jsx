import { useMemo, useState } from 'react'
import { Headset } from 'lucide-react'
import LeadsTable from '../components/LeadsTable'

export default function OpportunitiesPage({ leads = [], loading = false }) {
  const [apenasAtendimento, setApenasAtendimento] = useState(false)
  const oportunidades = useMemo(() => leads
    .filter((lead) => ['quente', 'muito quente'].includes(lead.classificacao_lead?.toLowerCase()))
    .sort((a, b) => (b.lead_score || 0) - (a.lead_score || 0)), [leads])

  const precisamDeAtendimento = oportunidades.filter((lead) => lead.precisa_de_humano === true)
  const maiorScore = oportunidades[0]?.lead_score ?? 0
  const lista = apenasAtendimento ? precisamDeAtendimento : oportunidades

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight">Oportunidades comerciais</h1>
        <p className="mt-2 text-sm text-slate-400">Revise os leads quentes e muito quentes em ordem de score e veja quem precisa de atendimento.</p>
      </header>

      <dl className="dashboard-panel opportunity-summary" aria-label="Resumo das oportunidades" aria-busy={loading}>
        <div>
          <dt>Oportunidades na fila</dt>
          <dd>{loading ? '…' : oportunidades.length}</dd>
        </div>
        <div>
          <dt>Maior score</dt>
          <dd>{loading ? '…' : maiorScore} {!loading && <span>/ 100</span>}</dd>
        </div>
        <div>
          <dt>Requerem atendimento humano</dt>
          <dd>{loading ? '…' : precisamDeAtendimento.length}</dd>
        </div>
      </dl>

      <section className="dashboard-panel overflow-hidden" aria-labelledby="oportunidades-titulo">
        <div className="opportunity-toolbar">
          <div>
            <h2 id="oportunidades-titulo" className="text-base font-semibold">Fila de oportunidades</h2>
            <p className="mt-1 text-sm text-slate-400" role="status">{loading ? 'Carregando oportunidades' : `${lista.length} de ${oportunidades.length} · maior score primeiro`}</p>
          </div>
          <label className="dashboard-control">
            <input type="checkbox" checked={apenasAtendimento} onChange={(event) => setApenasAtendimento(event.target.checked)} />
            <Headset size={16} aria-hidden="true" />
            Só com atendimento humano
          </label>
        </div>
        <LeadsTable
          leads={lista}
          loading={loading}
          hideInternalSearch
          workspaceView
          opportunityView
          emptyMessage={apenasAtendimento ? 'Nenhuma oportunidade requer atendimento humano.' : 'Nenhum lead quente ou muito quente na base.'}
        />
      </section>
    </div>
  )
}
