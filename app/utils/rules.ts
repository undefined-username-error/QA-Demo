// Reusable Vuetify validation rules. Each rule returns true or an error message.

type Rule = (v: unknown) => true | string

export const required =
  (label = 'This field'): Rule =>
  (v) =>
    (v !== null && v !== undefined && String(v).trim() !== '') || `${label} is required`

export const validEmail: Rule = (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)) || 'Email is invalid'

export const minLength =
  (n: number, label = 'This field'): Rule =>
  (v) =>
    !v || String(v).length >= n || `${label} must be at least ${n} characters`

export const strongPassword: Rule = (v) => {
  const s = String(v ?? '')
  if (s.length < 8) return 'Password must be at least 8 characters'
  if (!/[A-Z]/.test(s)) return 'Password must contain an uppercase letter'
  if (!/[0-9]/.test(s)) return 'Password must contain a number'
  return true
}

export const phone: Rule = (v) => !v || /^\+?[0-9 ()-]{7,20}$/.test(String(v)) || 'Phone number is invalid'

export const zip: Rule = (v) => /^[A-Za-z0-9 -]{3,10}$/.test(String(v ?? '')) || 'ZIP code is invalid'

export const cardNumber: Rule = (v) => {
  const digits = String(v ?? '').replace(/\s+/g, '')
  if (!/^\d{13,19}$/.test(digits)) return 'Card number must be 13 to 19 digits'
  return isValidCardNumber(digits) || 'Card number is invalid'
}

export const expiry: Rule = (v) => {
  const value = String(v ?? '')
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return 'Use the MM/YY format'
  return isExpiryInFuture(value) || 'Card has expired'
}

export const cvc: Rule = (v) => /^\d{3,4}$/.test(String(v ?? '')) || 'CVC must be 3 or 4 digits'
