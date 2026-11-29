export const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtShort = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

// Application-defined score bands (not clinical classifications)
export function scoreColor(score) {
  if (score < 40) return '#f59e0b'
  if (score < 60) return '#3b82f6'
  if (score < 80) return '#14b8a6'
  return '#8b5cf6'
}
export const DISCLAIMER =
  'MentalWell AI is an educational wellness estimation tool. It does not diagnose, treat, or prevent any mental health condition. Its scores are based on the available model and input data and should not replace professional guidance.'
export const SUPPORT =
  'If you are feeling ongoing distress, please consider speaking with a trusted adult, friend, or a qualified mental health professional. You deserve support, and reaching out is a sign of strength.'
