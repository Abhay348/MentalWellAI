import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, Send } from 'lucide-react'
import { Card, PageHeader } from '../components/ui'
import { api } from '../services/api'

const AGE_GROUPS = ['Under 18', '18-24', '25-34', '35-44', '45+']

// kind: slider (1-10) | number. optional fields may be left empty.
const SECTIONS = [
  { title: 'Sleep', fields: [
    { key: 'sleep_hours', label: 'Average sleep duration', unit: 'hours per night', kind: 'number', min: 0, max: 24, step: 0.5, ph: 'e.g. 7' },
    { key: 'sleep_quality', label: 'Sleep quality', kind: 'slider', min: 1, max: 10, low: 'Poor', high: 'Excellent' },
  ] },
  { title: 'Body & screens', fields: [
    { key: 'physical_activity', label: 'Daily physical activity', unit: 'minutes per day', kind: 'number', min: 0, max: 600, step: 5, ph: 'e.g. 30' },
    { key: 'screen_time', label: 'Daily screen time', unit: 'hours per day', kind: 'number', min: 0, max: 24, step: 0.5, ph: 'e.g. 6' },
    { key: 'water_intake', label: 'Daily water intake (optional)', unit: 'litres per day', kind: 'number', min: 0, max: 10, step: 0.1, ph: 'e.g. 2', optional: true },
  ] },
  { title: 'Mind & work', fields: [
    { key: 'stress_level', label: 'Perceived stress level', kind: 'slider', min: 1, max: 10, low: 'Calm', high: 'Very stressed' },
    { key: 'workload', label: 'Work / study pressure', kind: 'slider', min: 1, max: 10, low: 'Light', high: 'Heavy' },
    { key: 'work_life_balance', label: 'Work-life / study-life balance', kind: 'slider', min: 1, max: 10, low: 'Poor', high: 'Great' },
    { key: 'mood_score', label: 'Self-reported mood', kind: 'slider', min: 1, max: 10, low: 'Low', high: 'Great' },
  ] },
  { title: 'Connection & calm', fields: [
    { key: 'social_interaction', label: 'Social interaction frequency', unit: 'times per week you connect with friends/family', kind: 'number', min: 0, max: 14, step: 1, ph: 'e.g. 4' },
    { key: 'relaxation_frequency', label: 'Relaxation activities', unit: 'sessions per week (reading, music, walks, breathing...)', kind: 'number', min: 0, max: 14, step: 1, ph: 'e.g. 3' },
  ] },
]
const ALL = SECTIONS.flatMap((s) => s.fields)

const initial = () => {
  const s = { age_group: '' }
  ALL.forEach((f) => { s[f.key] = f.kind === 'slider' ? 5 : '' })
  return s
}

// Client-side validation mirrors the backend rules.
export function validate(values) {
  const errors = {}
  ALL.forEach((f) => {
    const v = values[f.key]
    if (v === '' || v === null || v === undefined) {
      if (!f.optional) errors[f.key] = 'This field is required'
      return
    }
    const n = Number(v)
    if (Number.isNaN(n)) errors[f.key] = 'Enter a number'
    else if (n < f.min || n > f.max) errors[f.key] = `Must be between ${f.min} and ${f.max}`
    else if (f.kind === 'slider' || f.step === 1) { if (!Number.isInteger(n)) errors[f.key] = 'Whole numbers only' }
  })
  return errors
}

export default function Assessment() {
  const navigate = useNavigate()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k, v) => { setValues((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })) }

  const submit = async (e) => {
    e.preventDefault()
    setServerError('')
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const body = { age_group: values.age_group || null }
    ALL.forEach((f) => { body[f.key] = values[f.key] === '' ? null : Number(values[f.key]) })
    setBusy(true)
    try {
      const res = await api.createAssessment(body)
      navigate(`/results/${res.assessment_id}`)
    } catch (err) { setServerError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title="Wellness assessment" subtitle="About 2 minutes. Answer for a typical recent day or week. Optional fields can be skipped." />
      <div className="grid gap-4 lg:grid-cols-2">
        {SECTIONS.map((sec) => (
          <Card key={sec.title} title={sec.title}>
            <div className="space-y-5">
              {sec.fields.map((f) => (
                <div key={f.key}>
                  <label className="label" htmlFor={f.key}>{f.label}</label>
                  {f.kind === 'slider' ? (
                    <>
                      <div className="flex items-center gap-3">
                        <input id={f.key} type="range" min={f.min} max={f.max} step="1" value={values[f.key]}
                          onChange={(e) => set(f.key, e.target.value)} className="w-full" />
                        <span className="w-8 text-center text-lg font-bold text-violet-500">{values[f.key]}</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400"><span>1 - {f.low}</span><span>10 - {f.high}</span></div>
                    </>
                  ) : (
                    <>
                      <input id={f.key} type="number" inputMode="decimal" className="input" min={f.min} max={f.max} step={f.step}
                        placeholder={f.ph} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} />
                      <p className="hint">{f.unit}</p>
                    </>
                  )}
                  {errors[f.key] && <p className="mt-1 text-xs text-rose-500" role="alert">{errors[f.key]}</p>}
                </div>
              ))}
              {sec.title === 'Sleep' && (
                <div>
                  <label className="label" htmlFor="age_group">Age group (optional)</label>
                  <select id="age_group" className="input" value={values.age_group} onChange={(e) => set('age_group', e.target.value)}>
                    <option value="">Prefer not to say</option>
                    {AGE_GROUPS.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
      {serverError && <p role="alert" className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">{serverError}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button className="btn-primary !px-6 !py-3" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {busy ? 'Estimating...' : 'Get my wellness estimate'}
        </button>
        <p className="text-xs text-slate-500 dark:text-slate-400">Your answers are saved to your private history. You can delete them any time.</p>
      </div>
    </form>
  )
}
