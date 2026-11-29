import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, History as HistoryIcon, Trash2 } from 'lucide-react'
import { EmptyState, ErrorBox, PageHeader, Spinner } from '../components/ui'
import useFetch from '../hooks/useFetch'
import { api } from '../services/api'
import { fmtDate, scoreColor } from '../utils'

export default function History() {
  const { data, loading, error, reload } = useFetch(api.history)
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  if (loading) return <Spinner label="Loading history..." />
  if (error) return <ErrorBox error={error} onRetry={reload} />

  const remove = async (id) => {
    if (!window.confirm('Delete this assessment permanently?')) return
    setBusyId(id); setActionError('')
    try { await api.deleteAssessment(id); await reload() }
    catch (e) { setActionError(e.message) }
    finally { setBusyId(null) }
  }

  if (!data.items.length) {
    return (<><PageHeader title="Assessment history" />
      <EmptyState icon={HistoryIcon} title="Nothing here yet" text="Your saved assessments will appear here."
        action={<Link to="/assessment" className="btn-primary"><ClipboardList className="h-4 w-4" /> Take assessment</Link>} /></>)
  }

  return (
    <>
      <PageHeader title="Assessment history" subtitle={`${data.total} saved assessment${data.total === 1 ? '' : 's'}`} />
      {actionError && <p role="alert" className="mb-3 text-sm text-rose-500">{actionError}</p>}
      <div className="glass overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
            <tr>{['Date', 'Score', 'Category', 'Sleep', 'Stress', 'Activity', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {data.items.map((a) => (
              <tr key={a.id} className="border-t border-slate-200/60 transition hover:bg-violet-500/5 dark:border-white/10">
                <td className="px-4 py-3">{fmtDate(a.created_at)}</td>
                <td className="px-4 py-3 font-bold" style={{ color: scoreColor(a.predicted_score) }}>{a.predicted_score}</td>
                <td className="px-4 py-3">{a.score_category}</td>
                <td className="px-4 py-3">{a.sleep_hours} h</td>
                <td className="px-4 py-3">{a.stress_level}/10</td>
                <td className="px-4 py-3">{a.physical_activity} min</td>
                <td className="flex justify-end gap-2 px-4 py-2">
                  <Link to={`/results/${a.id}`} className="btn-ghost !px-3 !py-1.5">View</Link>
                  <button className="btn-danger !px-3 !py-1.5" disabled={busyId === a.id} onClick={() => remove(a.id)} aria-label="Delete assessment"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
