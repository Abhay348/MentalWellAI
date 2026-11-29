import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { Disclaimer, SupportMessage } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function PublicLayout({ children }) {
  const { user } = useAuth()
  return (
    <div className="app-bg">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-8">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link to="/about" className="btn-ghost hidden sm:inline-flex">About</Link>
          {user ? <Link to="/dashboard" className="btn-primary">Dashboard</Link> : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
          <ThemeToggle />
        </nav>
      </header>
      <main className="page-enter mx-auto max-w-6xl px-4 pb-10 md:px-8">
        {children}
        <div className="mt-12 space-y-3"><SupportMessage /><Disclaimer /></div>
      </main>
    </div>
  )
}
