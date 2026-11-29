import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Palette, ShieldAlert, ShieldCheck, User } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'
import { Card, PageHeader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { api } from '../services/api'

export default function Settings() {
  const { user, logout } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [confirm, setConfirm] = useState('')

  const clearAll = async () => {
    if (!window.confirm('Delete ALL your saved assessments? This cannot be undone.')) return
    setErr(''); setMsg('')
    try { await api.deleteAllAssessments(); setMsg('All assessments deleted.') } catch (e) { setErr(e.message) }
  }
  const deleteAccount = async () => {
    setErr(''); setMsg('')
    try { await api.deleteAccount(); logout(); navigate('/') } catch (e) { setErr(e.message) }
  }

  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Account" icon={User}>
          <p className="text-sm"><b>{user.username}</b></p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
        </Card>
        <Card title="Appearance" icon={Palette}>
          <div className="flex items-center justify-between text-sm"><span>Current theme: <b className="capitalize">{theme}</b></span><ThemeToggle /></div>
        </Card>
        <Card title="Privacy & data use" icon={ShieldCheck} className="md:col-span-2">
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>We store only your username, email, a bcrypt password hash and the wellness answers you submit.</li>
            <li>Answers are used only to compute and display your own estimates, history and charts.</li>
            <li>Nothing is shared publicly. You can delete your data below at any time.</li>
          </ul>
        </Card>
        <Card title="Danger zone" icon={ShieldAlert} className="md:col-span-2">
          {msg && <p className="mb-3 text-sm text-teal-600 dark:text-teal-300" role="status">{msg}</p>}
          {err && <p className="mb-3 text-sm text-rose-500" role="alert">{err}</p>}
          <div className="flex flex-wrap items-end gap-6">
            <div>
              <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">Remove every saved assessment but keep your account.</p>
              <button onClick={clearAll} className="btn-danger">Delete all assessments</button>
            </div>
            <div>
              <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">Permanently delete your account and all data. Type <b>DELETE</b> to confirm.</p>
              <div className="flex gap-2">
                <input className="input !w-32" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Type DELETE to confirm" />
                <button onClick={deleteAccount} disabled={confirm !== 'DELETE'} className="btn-danger">Delete account</button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
