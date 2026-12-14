import { useEffect, useRef, useState } from 'react'
import { Bell, Check, Database, ShieldCheck, Sliders, Sparkles, Webhook, X } from 'lucide-react'

const conexoes = [
  { nome: 'Supabase PostgreSQL e Realtime', status: 'Conectado', icon: Database, tone: 'text-blue-success' },
  { nome: 'Automação n8n', status: 'Webhook ativo', icon: Webhook, tone: 'text-slate-300' },
  { nome: 'Google Gemini', status: 'API pronta', icon: Sparkles, tone: 'text-blue-analysis' },
]

export default function SettingsModal({ isOpen, onClose }) {
  const dialogRef = useRef(null)
  const [minScoreAlert, setMinScoreAlert] = useState(70)
  const [notifyHumanNeeded, setNotifyHumanNeeded] = useState(true)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [isOpen])

  if (!isOpen) return null

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      onClose()
    }, 800)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-title"
      className="settings-dialog dashboard-panel"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div>
        <header className="flex items-start gap-3 border-b border-blue-border p-4 sm:p-5">
          <span className="workspace-mark" aria-hidden="true"><Sliders size={18} /></span>
          <div className="min-w-0 flex-1">
            <h2 id="settings-title" className="text-lg font-semibold">Configurações da plataforma</h2>
            <p className="mt-1 text-sm text-slate-400">Preferências de alerta e integrações.</p>
          </div>
          <button type="button" onClick={onClose} className="ui-control settings-close" aria-label="Fechar configurações">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="space-y-4 p-4 sm:p-5">
          <section aria-labelledby="settings-alertas" className="settings-section">
            <h3 id="settings-alertas" className="flex items-center gap-2 text-sm font-semibold">
              <Bell size={16} className="text-blue-300" aria-hidden="true" /> Notificações
            </h3>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <label htmlFor="settings-score" className="text-slate-300">Score mínimo para alerta</label>
              <output htmlFor="settings-score" className="font-medium tabular-nums text-blue-200">≥ {minScoreAlert} pts</output>
            </div>
            <input
              id="settings-score"
              type="range"
              min="40"
              max="90"
              step="5"
              value={minScoreAlert}
              onChange={(event) => setMinScoreAlert(Number(event.target.value))}
              className="mt-2 h-8 w-full cursor-pointer accent-blue-primary"
            />

            <label className="settings-row mt-3 cursor-pointer">
              <span className="text-sm text-slate-200">Avisar quando o lead precisar de atendimento humano</span>
              <input
                type="checkbox"
                checked={notifyHumanNeeded}
                onChange={(event) => setNotifyHumanNeeded(event.target.checked)}
                className="size-4 shrink-0 cursor-pointer accent-blue-primary"
              />
            </label>
          </section>

          <section aria-labelledby="settings-integracoes" className="settings-section">
            <h3 id="settings-integracoes" className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck size={16} className="text-blue-300" aria-hidden="true" /> Integrações
            </h3>
            <ul className="mt-3 space-y-2">
              {conexoes.map(({ nome, status, icon: Icon, tone }) => (
                <li key={nome} className="settings-row flex-wrap text-sm">
                  <span className="flex items-center gap-2 text-slate-200"><Icon size={16} className={tone} aria-hidden="true" />{nome}</span>
                  <span className={`ml-auto text-xs font-medium ${tone}`}>{status}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-border p-4 sm:p-5">
          <span className="text-xs text-slate-400">v2.4.0-enterprise</span>
          <div className="ml-auto flex flex-wrap justify-end gap-2">
            <button type="button" onClick={onClose} className="dashboard-control">Cancelar</button>
            <button type="button" onClick={handleSave} disabled={saved} className="settings-save">
              {saved ? <><Check size={16} aria-hidden="true" /><span role="status">Salvo</span></> : 'Salvar preferências'}
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  )
}
