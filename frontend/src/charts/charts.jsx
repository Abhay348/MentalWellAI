import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Scatter,
  ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { fmtShort } from '../utils'

const tip = { backgroundColor: 'rgba(15,23,42,.92)', border: 'none', borderRadius: 12, color: '#fff', fontSize: 12 }
const axis = { fill: 'currentColor', fontSize: 11 }
const Wrap = ({ children, h = 260 }) => (
  <div className="text-slate-500 dark:text-slate-400" style={{ height: h }}>
    <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
  </div>
)

export function TrendChart({ data }) {
  const rows = data.map((d, i) => ({ ...d, label: fmtShort(d.date), n: i + 1 }))
  return (
    <Wrap>
      <AreaChart data={rows} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
        <XAxis dataKey="label" tick={axis} stroke="currentColor" />
        <YAxis domain={[0, 100]} tick={axis} stroke="currentColor" />
        <Tooltip contentStyle={tip} formatter={(v) => [v, 'Score']} />
        <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fill="url(#trendFill)"
          dot={{ r: 4, fill: '#8b5cf6' }} activeDot={{ r: 6 }} />
      </AreaChart>
    </Wrap>
  )
}

export function ScatterCard({ data, xLabel, color = '#8b5cf6' }) {
  return (
    <Wrap h={240}>
      <ScatterChart margin={{ top: 8, right: 12, left: -12, bottom: 16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
        <XAxis type="number" dataKey="x" name={xLabel} tick={axis} stroke="currentColor"
          label={{ value: xLabel, position: 'insideBottom', offset: -10, fill: 'currentColor', fontSize: 11 }} />
        <YAxis type="number" dataKey="y" name="Score" domain={[0, 100]} tick={axis} stroke="currentColor" />
        <Tooltip contentStyle={tip} cursor={{ strokeDasharray: '3 3' }} />
        <Scatter data={data} fill={color} />
      </ScatterChart>
    </Wrap>
  )
}

export function FeatureImportanceChart({ data }) {
  const rows = [...data].sort((a, b) => a.importance - b.importance)
  return (
    <Wrap h={340}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 40, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} horizontal={false} />
        <XAxis type="number" tick={axis} stroke="currentColor" />
        <YAxis type="category" dataKey="label" tick={axis} stroke="currentColor" width={130} />
        <Tooltip contentStyle={tip} formatter={(v) => [v, 'Importance (R² drop)']} />
        <Bar dataKey="importance" fill="#14b8a6" radius={[0, 8, 8, 0]} />
      </BarChart>
    </Wrap>
  )
}

export function ModelComparisonChart({ models }) {
  return (
    <Wrap h={300}>
      <BarChart data={models} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
        <XAxis dataKey="model_name" tick={axis} stroke="currentColor" />
        <YAxis tick={axis} stroke="currentColor" />
        <Tooltip contentStyle={tip} />
        <Legend />
        <Bar dataKey="mae" name="MAE" fill="#3b82f6" radius={[6, 6, 0, 0]} />
        <Bar dataKey="rmse" name="RMSE" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
      </BarChart>
    </Wrap>
  )
}

export function R2Chart({ models }) {
  return (
    <Wrap h={300}>
      <BarChart data={models} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
        <XAxis dataKey="model_name" tick={axis} stroke="currentColor" />
        <YAxis domain={[0, 1]} tick={axis} stroke="currentColor" />
        <Tooltip contentStyle={tip} />
        <Bar dataKey="r2" name="R² score" fill="#14b8a6" radius={[6, 6, 0, 0]} />
      </BarChart>
    </Wrap>
  )
}
