import { Brain } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2 font-extrabold tracking-tight">
      <span className="rounded-xl bg-gradient-to-br from-violet-500 to-teal-400 p-2 text-white shadow-md"><Brain className="h-5 w-5" /></span>
      <span className="text-lg">MentalWell <span className="bg-gradient-to-r from-violet-500 to-teal-400 bg-clip-text text-transparent">AI</span></span>
    </Link>
  )
}
