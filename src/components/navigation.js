import { BrainCircuit, ChartNoAxesCombined, LayoutDashboard, Target, Users } from 'lucide-react'

export const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Leads', icon: Users, path: '/leads' },
  { label: 'Inteligência', icon: BrainCircuit, path: '/inteligencia' },
  { label: 'Desempenho', icon: ChartNoAxesCombined, path: '/desempenho' },
  { label: 'Oportunidades', icon: Target, path: '/oportunidades' },
]
