import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BarChart3, ClipboardList, Cpu, History, Info, LayoutDashboard, Lightbulb, LogOut, Menu,
  Settings, X } from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { Disclaimer, SupportMessage } from '../components/ui'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assessment', label: 'New Assessment', icon: ClipboardList },
  { to: '/recommendations', label: 'Recommendations', icon: Lightbulb },
  { to: '/history', label: 'History', icon: History },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/model', label: 'Model Performance', icon: Cpu },
  { to: '/about', label: 'About Project', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function AppLayout({ children }) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const doLogout = () => { logout(); navigate('/') }

  const sidebar = (
    <nav className="flex h-full flex-col p-4">
      <div className="mb-8 px-2"><Logo to="/dashboard" /></div>
      <ul className="flex-1 space-y-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink to={to} onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/90 to-teal-500/90 text-white shadow-md'
                    : 'text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/10'}`}>
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="glass mt-4 p-3 text-xs">
        <p className="font-semibold">{user?.username}</p>
        <p className="truncate text-slate-500 dark:text-slate-400">{user?.email}</p>
        <button onClick={doLogout} className="btn-ghost mt-3 w-full !py-1.5"><LogOut className="h-3.5 w-3.5" /> Log out</button>
      </div>
    </nav>
  )

  return (
    <div className="app-bg">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/50 bg-white/40 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/40 lg:block">{sidebar}</aside>
      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white dark:bg-slate-900">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/40 bg-white/40 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/40 md:px-8">
          <button className="btn-ghost !p-2.5 lg:hidden" onClick={() => setOpen(!open)} aria-label="Open menu">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <p className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">Educational wellness estimates - not medical advice</p>
          <ThemeToggle />
        </header>
        <main className="page-enter mx-auto max-w-6xl px-4 py-6 md:px-8">
          {children ?? <Outlet />}
          <div className="mt-10 space-y-3"><SupportMessage /><Disclaimer /></div>
        </main>
      </div>
    </div>
  )
}
