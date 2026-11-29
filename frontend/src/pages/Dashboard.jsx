import { Link } from 'react-router-dom'
import { Activity, ClipboardList, Gauge, History, Moon, TrendingDown, TrendingUp, Wind } from 'lucide-react'
import { TrendChart } from '../charts/charts'
import { Card, EmptyState, ErrorBox, PageHeader, Skeleton, StatCard } from '../components/ui'
import useFetch from '../hooks/useFetch'
import { api } from '../services/api'
import { fmtDate, scoreColor } from '../utils'

export default function Dashboard() {
  const { data: d, loading, error, reload } = useFetch(api.dashboard)

  if (loading) {
    return (<><PageHeader title="Dashboard" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)}</div></>)
  }
  if (error) return <ErrorBox error={error} onRetry={reload} />

  const cta = <Link to="/assessment" className="btn-primary"><ClipboardList className="h-4 w-4" /> New assessment</Link>
  if (!d.latest) {
    return (<>
      <PageHeader title={`Hello, ${d.username}`} subtitle="Your wellness dashboard" />
      <EmptyState icon={Gauge} title="No assessments yet"
        text="Take your first short wellness assessment to see your estimated score, trends and personalised suggestions." action={cta} />
    </>)
  }

  const change = d.change
  return (
    <>
      <PageHeader title={`Hello, ${d.username}`} subtitle="Here is how your recent assessments look." action={cta} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Latest wellness score" value={<span style={{ color: scoreColor(d.latest.score) }}>{d.latest.score}</span>}
          sub={d.latest.category} icon={Gauge} tone="violet" />
        <StatCard label="Previous assessment" value={d.previous ? d.previous.score : '-'} icon={change >= 0 ? TrendingUp : TrendingDown} tone="blue"
          sub={change == null ? 'Take another assessment to compare' : `${change >= 0 ? '+' : ''}${change} points since then`} />
        <StatCard label="Average sleep duration" value={`${d.avg_sleep} h`} sub="across all your assessments" icon={Moon} tone="blue" />
        <StatCard label="Stress indicator" value={d.stress_label} sub={`Latest ${d.latest_stress}/10 - average ${d.avg_stress}/10 (self-reported)`} icon={Wind} tone="teal" />
        <StatCard label="Physical activity" value={`${d.avg_activity} min`} sub="average per day" icon={Activity} tone="teal" />
        <Card title="Assessment history" icon={History} action={<Link to="/history" className="text-xs font-semibold text-violet-500">View all</Link>}>
          <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{d.total_assessments} saved in total</p>
          <ul className="space-y-1.5 text-sm">
            {d.recent.map((r) => (
              <li key={r.id}>
                <Link to={`/results/${r.id}`} className="flex justify-between rounded-lg px-2 py-1 hover:bg-violet-500/10">
                  <span className="text-slate-500 dark:text-slate-400">{fmtDate(r.created_at)}</span>
                  <b style={{ color: scoreColor(r.score) }}>{r.score}</b>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card title="Wellness score trend" icon={TrendingUp} className="mt-4">
        {d.trend.length < 2
          ? <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">Save at least two assessments to see a trend.</p>
          : <TrendChart data={d.trend} />}
      </Card>
    </>
  )
}
