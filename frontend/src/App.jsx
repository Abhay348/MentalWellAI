import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import PublicLayout from './layouts/PublicLayout'
import About from './pages/About'
import Analytics from './pages/Analytics'
import Assessment from './pages/Assessment'
import Dashboard from './pages/Dashboard'
import History from './pages/History'
import Landing from './pages/Landing'
import { Login, Register } from './pages/AuthPages'
import ModelPerformance from './pages/ModelPerformance'
import RecommendationsPage from './pages/RecommendationsPage'
import Results from './pages/Results'
import Settings from './pages/Settings'

// The About page is visible to everyone; it just uses a different shell when logged in.
function AboutRoute() {
  const { user } = useAuth()
  return user ? <AppLayout><About /></AppLayout> : <PublicLayout><About /></PublicLayout>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Landing /></PublicLayout>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/about" element={<AboutRoute />} />

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/assessment" element={<Assessment />} />
        <Route path="/results/:id" element={<Results />} />
        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/history" element={<History />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/model" element={<ModelPerformance />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
