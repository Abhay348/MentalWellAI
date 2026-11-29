import { Link } from 'react-router-dom'
import { Activity, BarChart3, Brain, Lightbulb, LineChart, ShieldCheck, Sparkles } from 'lucide-react'

const FEATURES = [
  { icon: Brain, title: 'ML-powered estimate', text: 'Five regression models are trained and compared; the best one estimates your 0-100 wellness score.' },
  { icon: Sparkles, title: 'Explained results', text: 'See which habits raise or lower the estimate compared with typical values.' },
  { icon: Lightbulb, title: 'Gentle suggestions', text: 'Optional, supportive, non-medical ideas based on your answers.' },
  { icon: LineChart, title: 'Track your trend', text: 'Save assessments and watch your score and habits change over time.' },
  { icon: BarChart3, title: 'Interactive analytics', text: 'Explore how sleep, stress and activity relate to your score.' },
  { icon: ShieldCheck, title: 'Privacy-first', text: 'No names, diagnoses or medications. Delete any assessment or your account any time.' },
]

export default function Landing() {
  return (
    <>
      <section className="py-14 text-center md:py-24">
        <span className="glass inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
          <Activity className="h-3.5 w-3.5" /> Educational B.Tech CSE project
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
          Understand your daily habits with{' '}
          <span className="bg-gradient-to-r from-violet-500 via-indigo-500 to-teal-400 bg-clip-text text-transparent">intelligent wellness analytics</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-slate-600 dark:text-slate-300">
          Answer a short questionnaire about sleep, stress, activity and more. MentalWell AI estimates a wellness
          score from lifestyle patterns, explains what influenced it and suggests small, optional next steps.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/register" className="btn-primary !px-6 !py-3">Start free assessment</Link>
          <Link to="/about" className="btn-ghost !px-6 !py-3">How it works</Link>
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Not a diagnosis. Not a medical tool.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <article key={title} className="glass p-6 transition hover:-translate-y-1">
            <span className="inline-flex rounded-xl bg-gradient-to-br from-violet-500/20 to-teal-400/20 p-3"><Icon className="h-5 w-5 text-violet-500" /></span>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{text}</p>
          </article>
        ))}
      </section>
    </>
  )
}
