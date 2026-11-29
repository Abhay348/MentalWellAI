import { Droplets, Dumbbell, HeartPulse, Monitor, Moon, Smile, Sparkles, Users, Wind, Scale } from 'lucide-react'

const ICONS = { Sleep: Moon, Stress: Wind, Activity: Dumbbell, 'Screen time': Monitor, Social: Users,
  Relaxation: Sparkles, Balance: Scale, Mood: Smile, Hydration: Droplets, General: HeartPulse }

export default function RecommendationList({ items }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((r) => {
        const Icon = ICONS[r.area] || HeartPulse
        return (
          <article key={r.title} className="glass p-4">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-violet-500/10 p-2"><Icon className="h-4 w-4 text-violet-500" /></span>
              <span className="text-xs font-semibold uppercase tracking-wide text-teal-600 dark:text-teal-300">{r.area}</span>
            </div>
            <h4 className="mt-3 font-semibold">{r.title}</h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.text}</p>
          </article>
        )
      })}
    </div>
  )
}
