import { PanelLeft, Settings, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import { navigation } from './navigation'

export default function Sidebar({ onOpenSettings, compact, onToggle, onClose }) {
  return (
    <aside className={`workspace-sidebar ${compact ? 'workspace-sidebar--compact' : ''}`}>
      <div className="workspace-brand">
        <span className="workspace-mark"><BrandLogo size={21} /></span>
        <span>Sales Intelligence <small>AI</small></span>
        {onClose && <button type="button" className="ui-control ml-auto" aria-label="Fechar navegação" onClick={onClose}><X size={18} /></button>}
      </div>
      <nav aria-label="Navegação principal">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} className="workspace-link" title={label} aria-label={label} onClick={onClose}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="workspace-footer">
        <button type="button" className="workspace-link" title="Configurações" aria-label="Configurações" onClick={() => { onClose?.(); onOpenSettings() }}>
          <Settings size={18} /><span>Configurações</span>
        </button>
        {onToggle && <button type="button" className="workspace-link" title={compact ? 'Expandir navegação' : 'Recolher navegação'} aria-label={compact ? 'Expandir navegação' : 'Recolher navegação'} onClick={onToggle}>
          <PanelLeft size={18} /><span>Recolher</span>
        </button>}
      </div>
    </aside>
  )
}
