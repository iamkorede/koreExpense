// Main application container.
// Shows the Auth screen until logged in, then "Welcome, <name>" + the tracker.
import { useEffect, useState } from 'react'
import './App.css'
import Auth from './components/Auth'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import ExpenseSummary from './components/ExpenseSummary'
import {
  getCurrentUser,
  logout,
  getExpenses,
  addExpense as apiAddExpense,
  deleteExpense as apiDeleteExpense,
} from './api'

function App() {
  const [user, setUser] = useState(getCurrentUser)
  const [expenses, setExpenses] = useState([])
  const [loadedUserKey, setLoadedUserKey] = useState(null)
  const [error, setError] = useState('')

  const userKey = user ? `${user.id ?? ''}:${user.email ?? ''}` : null
  const loading = Boolean(userKey) && loadedUserKey !== userKey

  const handleLogout = () => {
    logout()
    setUser(null)
    setExpenses([])
    setLoadedUserKey(null)
    setError('')
  }

  // load expenses from the API once logged in
  useEffect(() => {
    if (!userKey) return
    let active = true

    getExpenses()
      .then((data) => {
        if (!active) return
        setExpenses(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401 || err.message?.toLowerCase().includes('token')) {
          logout()
          setUser(null)
          setExpenses([])
          setLoadedUserKey(null)
          setError('')
        } else {
          setError(err.message || 'Failed to load expenses')
        }
      })
      .finally(() => {
        if (active) setLoadedUserKey(userKey)
      })

    return () => {
      active = false
    }
  }, [userKey])

  const addExpense = async (expense) => {
    setError('')
    try {
      const created = await apiAddExpense(expense)
      setExpenses((prev) => [created, ...prev])
    } catch (err) {
      if (err.status === 401 || err.message?.toLowerCase().includes('token')) {
        handleLogout()
        return
      }
      throw err
    }
  }

  const deleteExpense = async (id) => {
    setError('')
    try {
      await apiDeleteExpense(id)
      setExpenses((prev) => prev.filter((e) => e.id !== id))
    } catch (err) {
      if (err.status === 401 || err.message?.toLowerCase().includes('token')) {
        handleLogout()
        return
      }
      setError(err.message || 'Failed to delete expense')
    }
  }

  if (!user) return <Auth onAuth={setUser} />

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-content">
            <h1>Welcome, {user.name || user.email}</h1>
            <h2>KoreExpense</h2>
            <p>Track your spending wisely</p>
            <button className="logout-btn" onClick={handleLogout}>Log out</button>
          </div>
        </header>

        {error && (
          <div className="app-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="app-error-dismiss"
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        <div className="main-content">
          <div className="left-panel">
            <ExpenseForm onAddExpense={addExpense} />
          </div>
          <div className="right-panel">
            <ExpenseSummary expenses={expenses} />
            <ExpenseList
              expenses={expenses}
              onDeleteExpense={deleteExpense}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
