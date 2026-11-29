import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ScoreGauge from '../components/ScoreGauge'
import { EmptyState, ErrorBox } from '../components/ui'
import { validate } from '../pages/Assessment'
import { scoreColor } from '../utils'

const valid = {
  age_group: '', sleep_hours: '7', sleep_quality: 7, physical_activity: '30', screen_time: '5',
  water_intake: '', stress_level: 4, workload: 5, work_life_balance: 6, mood_score: 7,
  social_interaction: '3', relaxation_frequency: '2',
}

describe('assessment validation', () => {
  it('accepts valid input and allows optional fields to be empty', () => {
    expect(validate(valid)).toEqual({})
  })
  it('rejects missing required fields', () => {
    expect(validate({ ...valid, sleep_hours: '' }).sleep_hours).toBeTruthy()
  })
  it('rejects out-of-range values', () => {
    expect(validate({ ...valid, sleep_hours: '30' }).sleep_hours).toMatch(/between/)
    expect(validate({ ...valid, social_interaction: '20' }).social_interaction).toBeTruthy()
  })
  it('rejects fractional values where whole numbers are required', () => {
    expect(validate({ ...valid, relaxation_frequency: '2.5' }).relaxation_frequency).toBeTruthy()
  })
})

describe('score helpers and UI states', () => {
  it('maps scores to the application-defined bands', () => {
    expect(scoreColor(10)).not.toEqual(scoreColor(90))
    expect(scoreColor(39)).toEqual(scoreColor(0))
    expect(scoreColor(40)).toEqual(scoreColor(59))
  })
  it('renders the gauge with an accessible label', () => {
    render(<ScoreGauge score={72} />)
    expect(screen.getByLabelText(/Score 72 out of 100/)).toBeInTheDocument()
  })
  it('renders empty and error states', () => {
    render(<><EmptyState title="Nothing yet" text="Add data" /><ErrorBox error={new Error('boom')} /></>)
    expect(screen.getByText('Nothing yet')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('boom')
  })
})
