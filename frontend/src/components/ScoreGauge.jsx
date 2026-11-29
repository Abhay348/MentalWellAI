import { useEffect, useState } from 'react'
import { scoreColor } from '../utils'

// Circular gauge for a 0-100 score with an animated fill.
export default function ScoreGauge({ score, size = 200 }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setShown(score), 80)
    return () => clearTimeout(t)
  }, [score])
  const r = 54
  const c = 2 * Math.PI * r
  const color = scoreColor(score)
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-label={`Score ${score} out of 100`}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-200 dark:text-white/10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-extrabold" style={{ color }}>{Math.round(score)}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">out of 100</span>
      </div>
    </div>
  )
}
