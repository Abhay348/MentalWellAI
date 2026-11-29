import { PageHeader, Card } from '../components/ui'

const STACK = [
  ['Frontend', 'React 18, Vite, Tailwind CSS, Recharts, Lucide'],
  ['Backend', 'Python, FastAPI, Pydantic, JWT + bcrypt'],
  ['ML', 'scikit-learn Pipelines, Linear/Tree/Forest/Gradient Boosting (+ XGBoost optional), Joblib'],
  ['Database', 'MySQL via SQLAlchemy'],
]

export default function About() {
  return (
    <>
      <PageHeader title="About MentalWell AI" subtitle="An educational machine-learning wellness estimator." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="What it does">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You answer 12 short lifestyle questions (two are optional). A regression model estimates a wellness score from 0-100,
            shows which answers pushed the estimate up or down, and a rule-based engine offers gentle, optional suggestions.
          </p>
        </Card>
        <Card title="What it is NOT">
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Not a diagnosis, screening or clinical assessment.</li>
            <li>Not trained on real patient data - the dataset is <b>synthetic</b>.</li>
            <li>Not a substitute for a qualified professional.</li>
          </ul>
        </Card>
        <Card title="Technology stack">
          <dl className="space-y-2 text-sm">{STACK.map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="text-slate-600 dark:text-slate-300">{v}</dd></div>)}</dl>
        </Card>
        <Card title="How your data is used">
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Only your username, email, hashed password and assessment answers are stored.</li>
            <li>No names, diagnoses or medication details are requested.</li>
            <li>Your data is shown only to you and is never public.</li>
            <li>You can delete single assessments, all assessments, or your whole account in Settings.</li>
          </ul>
        </Card>
        <Card title="Score bands" className="md:col-span-2">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            0-39 lower estimated wellness - 40-59 moderate - 60-79 good - 80-100 higher. These are application-defined bands, not clinical classifications.
          </p>
        </Card>
      </div>
    </>
  )
}
