// Small shared UI building blocks.
import { AlertTriangle, HeartHandshake, Info, Loader2 } from 'lucide-react'
import { DISCLAIMER, SUPPORT } from '../utils'

export function Card({ title, icon: Icon, action, className = '', children }) {
  return (
    <section className={`glass p-5 ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {Icon && <Icon className="h-4 w-4 text-violet-500" />}
            {title}
          </h3>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function StatCard({ label, value, sub, icon: Icon, tone = 'violet' }) {
  const tones = {
    violet: 'from-violet-500/20 to-violet-500/0 text-violet-500',
    blue: 'from-sky-500/20 to-sky-500/0 text-sky-500',
    teal: 'from-teal-500/20 to-teal-500/0 text-teal-500',
  }
  return (
    <div className={`glass relative overflow-hidden p-5 bg-gradient-to-br ${tones[tone].split(' ').slice(0, 2).join(' ')}`}>
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        {Icon && <Icon className={`h-5 w-5 ${tones[tone].split(' ')[2]}`} />}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  )
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-slate-500 dark:text-slate-400" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-violet-500" />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function Skeleton({ className = 'h-28' }) {
  return <div className={`glass animate-pulse ${className}`} />
}

export function EmptyState({ icon: Icon = Info, title, text, action }) {
  return (
    <div className="glass flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 rounded-2xl bg-violet-500/10 p-4"><Icon className="h-8 w-8 text-violet-500" /></div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="glass flex items-start gap-3 border-rose-400/40 p-4" role="alert">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
      <div className="flex-1 text-sm">
        <p className="font-semibold text-rose-600 dark:text-rose-300">Something went wrong</p>
        <p className="text-slate-600 dark:text-slate-300">{error?.message || String(error)}</p>
        {onRetry && <button onClick={onRetry} className="btn-ghost mt-3 !py-1.5">Try again</button>}
      </div>
    </div>
  )
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Disclaimer({ compact = false }) {
  return (
    <div className="glass flex gap-3 border-amber-400/40 p-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
      <p>{DISCLAIMER}{compact ? '' : ''}</p>
    </div>
  )
}

export function SupportMessage({ text = SUPPORT }) {
  return (
    <div className="glass flex gap-3 border-teal-400/40 bg-teal-500/5 p-4 text-sm leading-relaxed">
      <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />
      <p>{text}</p>
    </div>
  )
}
