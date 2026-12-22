const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
let token = localStorage.getItem('token') || ''

function normalizeExpense(expense) {
  return {
    ...expense,
    amount: Number(expense.amount),
  }
}

async function request(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: 'Bearer ' + token } : {}),
      ...options.headers,
    },
  })
  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }
  if (!res.ok) {
    const err = new Error(data?.error || 'Request failed')
    err.status = res.status
    throw err
  }
  return data
}

export async function login(email, password) {
  const data = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  token = data.token
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(data.user))
  return data.user
}

export async function register(name, email, password) {
  const trimmedName = name.trim()
  const data = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: trimmedName, email, password }),
  })
  const user = { name: trimmedName, ...data.user }
  token = data.token
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
  return user
}

export function logout() {
  token = ''
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export function getCurrentUser() {
  if (!localStorage.getItem('token')) return null
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export const getExpenses = async () => {
  const expenses = await request('/api/expenses')
  return Array.isArray(expenses) ? expenses.map(normalizeExpense) : []
}
export const getSummary = () => request('/api/expenses/summary')
export const addExpense = async (expense) => {
  const created = await request('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(expense),
  })
  return normalizeExpense(created)
}
export const deleteExpense = (id) =>
  request('/api/expenses/' + id, { method: 'DELETE' })
