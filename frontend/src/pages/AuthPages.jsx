import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { Disclaimer } from '../components/ui'
import { useAuth } from '../context/AuthContext'

function Shell({ title, subtitle, children, footer }) {
  return (
    <div className="app-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="mb-6"><Logo /></div>
      <div className="glass page-enter w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        {children}
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</p>
      </div>
      <div className="mt-6 w-full max-w-md"><Disclaimer /></div>
    </div>
  )
}

function Field({ label, error, ...props }) {
  return (
    <div>
      <label className="label" htmlFor={props.name}>{label}</label>
      <input id={props.name} className="input" {...props} />
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  )
}

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/dashboard'
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try { await login(form); navigate(from, { replace: true }) }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <Shell title="Welcome back" subtitle="Log in to see your wellness dashboard."
      footer={<>New here? <Link to="/register" className="font-semibold text-violet-500">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" name="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" value={form.password} onChange={set('password')} />
        {error && <p role="alert" className="rounded-lg bg-rose-500/10 p-2 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Log in</button>
      </form>
    </Shell>
  )
}

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setBusy(true)
    try {
      await register({ username: form.username, email: form.email, password: form.password })
      navigate('/dashboard', { replace: true })
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <Shell title="Create your account" subtitle="Only a username, email and password - no personal details needed."
      footer={<>Already registered? <Link to="/login" className="font-semibold text-violet-500">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Username" name="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_]+" title="Letters, numbers and underscores" value={form.username} onChange={set('username')} />
        <Field label="Email" name="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
        <Field label="Password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={form.password} onChange={set('password')} />
        <p className="hint -mt-2">At least 8 characters, mixing letters and numbers/symbols.</p>
        <Field label="Confirm password" name="confirm" type="password" required autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        <p className="hint">Your data is used only to compute and show your own wellness estimates. See Settings to delete it any time.</p>
        {error && <p role="alert" className="rounded-lg bg-rose-500/10 p-2 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Create account</button>
      </form>
    </Shell>
  )
}
