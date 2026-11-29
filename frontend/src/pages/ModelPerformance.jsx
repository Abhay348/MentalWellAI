import { Trophy } from 'lucide-react'
import { FeatureImportanceChart, ModelComparisonChart, R2Chart } from '../charts/charts'
import { Card, EmptyState, ErrorBox, PageHeader, Spinner } from '../components/ui'
import useFetch from '../hooks/useFetch'
import { api } from '../services/api'

export default function ModelPerformance() {
  const { data: m, loading, error, reload } = useFetch(api.modelPerformance)
  if (loading) return <Spinner label="Loading model metrics..." />
  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (!m.models.length) {
    return <EmptyState title="No model metrics found" text="Train the model first (python -m ml.train), then restart the backend." />
  }
  return (
    <>
      <PageHeader title="ML model performance" subtitle={m.dataset} />
      <Card title="Metrics on the held-out test set (20%)" icon={Trophy}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>{['Model', 'MAE', 'RMSE', 'R²'].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
            </thead>
            <tbody>
              {m.models.map((x) => (
                <tr key={x.model_name} className="border-t border-slate-200/60 dark:border-white/10">
                  <td className="px-3 py-2 font-medium">{x.model_name} {x.is_best && <span className="ml-2 rounded-full bg-teal-500/15 px-2 py-0.5 text-xs text-teal-600 dark:text-teal-300">selected</span>}</td>
                  <td className="px-3 py-2">{x.mae}</td><td className="px-3 py-2">{x.rmse}</td><td className="px-3 py-2">{x.r2}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          The selected model was chosen by 5-fold cross-validated RMSE on the training split only, so the test set was never used to pick it.
        </p>
      </Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Error comparison (lower is better)"><ModelComparisonChart models={m.models} /></Card>
        <Card title="R² score (higher is better)"><R2Chart models={m.models} /></Card>
      </div>
      <Card title="Feature importance (permutation, R² drop)" className="mt-4"><FeatureImportanceChart data={m.feature_importance} /></Card>
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        The training data is synthetic and generated from a known rule plus noise, so high scores show the models can recover that rule. They are NOT evidence of real-world or clinical accuracy.
      </p>
    </>
  )
}
