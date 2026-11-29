import { Link } from 'react-router-dom'
import { BarChart3, ClipboardList } from 'lucide-react'
import { FeatureImportanceChart, ScatterCard, TrendChart } from '../charts/charts'
import { Card, EmptyState, ErrorBox, PageHeader, Spinner } from '../components/ui'
import useFetch from '../hooks/useFetch'
import { api } from '../services/api'

export default function Analytics() {
  const { data: a, loading, error, reload } = useFetch(api.analytics)
  if (loading) return <Spinner label="Crunching your numbers..." />
  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (!a.count) {
    return (<><PageHeader title="Analytics" />
      <EmptyState icon={BarChart3} title="No data to analyse yet" text="Charts are drawn from your saved assessments. Take one to get started."
        action={<Link to="/assessment" className="btn-primary"><ClipboardList className="h-4 w-4" /> Take assessment</Link>} /></>)
  }
  return (
    <>
      <PageHeader title="Analytics" subtitle="Explore how your habits relate to your estimated scores." />
      <div className="space-y-4">
        <Card title="Wellness score trend">{a.count < 2 ? <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">Save one more assessment to see a trend line.</p> : <TrendChart data={a.trend} />}</Card>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Sleep vs wellness score"><ScatterCard data={a.sleep_vs_score} xLabel="Sleep (hours)" color="#3b82f6" /></Card>
          <Card title="Stress vs wellness score"><ScatterCard data={a.stress_vs_score} xLabel="Stress (1-10)" color="#8b5cf6" /></Card>
          <Card title="Activity vs wellness score"><ScatterCard data={a.activity_vs_score} xLabel="Activity (min/day)" color="#14b8a6" /></Card>
        </div>
        <Card title="Feature importance (model)">
          <FeatureImportanceChart data={a.feature_importance} />
        </Card>
        <p className="text-xs text-slate-500 dark:text-slate-400">{a.note} With only a few points, scatter charts show individual entries, not statistical relationships.</p>
      </div>
    </>
  )
}
