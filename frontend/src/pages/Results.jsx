import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, Info, Lightbulb, Trash2 } from 'lucide-react'
import ScoreGauge from '../components/ScoreGauge'
import { Card, ErrorBox, PageHeader, Spinner } from '../components/ui'
import useFetch from '../hooks/useFetch'
import { api } from '../services/api'
import { fmtDate, scoreColor } from '../utils'

function FactorRow({ f }) {
  const pos = f.impact >= 0
  const width = Math.min(Math.abs(f.impact) * 6, 100)
  return (
    <li className="text-sm">
      <div className="flex justify-between">
        <span>{f.label}</span>
        <span className={pos ? 'font-semibold text-teal-500' : 'font-semibold text-amber-500'}>{pos ? '+' : ''}{f.impact} pts</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/10">
        <div className={`h-full rounded-full ${pos ? 'bg-teal-400' : 'bg-amber-400'}`} style={{ width: `${width}%` }} />
      </div>
    </li>
  )
}

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: r, loading, error, reload } = useFetch(() => api.getAssessment(id), [id])
  const [deleting, setDeleting] = useState(false)

  if (loading) return <Spinner label="Loading your results..." />
  if (error) return <ErrorBox error={error} onRetry={error.status === 404 ? () => navigate('/history') : reload} />

  const remove = async () => {
    if (!window.confirm('Delete this assessment permanently?')) return
    setDeleting(true)
    try { await api.deleteAssessment(id); navigate('/history') }
    catch { setDeleting(false) }
  }

  return (
    <>
      <PageHeader title="Your wellness estimate" subtitle={r.created_at ? `Assessment from ${fmtDate(r.created_at)}` : ''}
        action={<Link to="/assessment" className="btn-ghost">New assessment</Link>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col items-center text-center lg:col-span-1">
          <ScoreGauge score={r.score} />
          <p className="mt-3 text-lg font-bold" style={{ color: scoreColor(r.score) }}>{r.category}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Approximate range {r.range_low} - {r.range_high} (95% of errors on held-out <b>synthetic</b> test data - an illustration of model uncertainty, not a clinical interval).
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Score bands (application-defined): 0-39 lower - 40-59 moderate - 60-79 good - 80-100 higher.</p>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card title="What influenced this estimate" icon={Info}>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-600 dark:text-teal-300">Raising the estimate</h4>
                {r.top_positive_factors.length
                  ? <ul className="space-y-3">{r.top_positive_factors.map((f) => <FactorRow key={f.feature} f={f} />)}</ul>
                  : <p className="text-sm text-slate-500 dark:text-slate-400">No strong positive factors this time.</p>}
              </div>
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-300">May benefit from attention</h4>
                {r.top_negative_factors.length
                  ? <ul className="space-y-3">{r.top_negative_factors.map((f) => <FactorRow key={f.feature} f={f} />)}</ul>
                  : <p className="text-sm text-slate-500 dark:text-slate-400">Nothing stands out - nice balance.</p>}
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Points show how much each answer moves the model's estimate compared with a typical value. This describes the model, not medical cause and effect.
            </p>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Positive lifestyle indicators" icon={CheckCircle2}>
              {r.positives.length
                ? <ul className="space-y-1.5 text-sm">{r.positives.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />{p}</li>)}</ul>
                : <p className="text-sm text-slate-500 dark:text-slate-400">Small steps count - see the suggestions below.</p>}
            </Card>
            <Card title="Areas that may benefit from attention" icon={Lightbulb}>
              {r.attention.length
                ? <div className="flex flex-wrap gap-2">{r.attention.map((a) => <span key={a} className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">{a}</span>)}</div>
                : <p className="text-sm text-slate-500 dark:text-slate-400">No areas flagged.</p>}
            </Card>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/recommendations" className="btn-primary"><Lightbulb className="h-4 w-4" /> See wellness suggestions</Link>
        <button onClick={remove} disabled={deleting} className="btn-danger"><Trash2 className="h-4 w-4" /> Delete this assessment</button>
      </div>
    </>
  )
}
