import { Link } from 'react-router-dom'
import { ClipboardList, Lightbulb } from 'lucide-react'
import RecommendationList from '../components/Recommendations'
import { EmptyState, ErrorBox, PageHeader, Spinner } from '../components/ui'
import useFetch from '../hooks/useFetch'
import { api } from '../services/api'
import { fmtDate } from '../utils'

export default function RecommendationsPage() {
  const { data: r, loading, error, reload } = useFetch(api.latestAssessment)
  if (loading) return <Spinner label="Preparing your suggestions..." />
  if (error?.status === 404) {
    return <EmptyState icon={Lightbulb} title="No suggestions yet" text="Complete an assessment and we'll suggest a few gentle, optional ideas based on your answers."
      action={<Link to="/assessment" className="btn-primary"><ClipboardList className="h-4 w-4" /> Take assessment</Link>} />
  }
  if (error) return <ErrorBox error={error} onRetry={reload} />
  return (
    <>
      <PageHeader title="Wellness suggestions" subtitle={`Based on your latest assessment (${fmtDate(r.created_at)}). These are optional ideas, not treatment or medical advice.`} />
      <RecommendationList items={r.recommendations} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Pick one small thing that feels doable. There is no pressure to change everything at once.</p>
    </>
  )
}
