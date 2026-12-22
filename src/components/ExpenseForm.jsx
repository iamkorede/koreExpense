// Import React hooks and CSS stylesheet
import { useState } from 'react'
import '../styles/ExpenseForm.css'

function getTodayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * ExpenseForm Component
 * Provides a form for users to add new expenses
 * Props:
 *   - onAddExpense: Callback function to handle adding a new expense
 */
export default function ExpenseForm({ onAddExpense }) {
  // Initialize form state with empty values and today's date
  const [formData, setFormData] = useState({
    description: '', // What the expense was for
    amount: '',      // How much was spent
    category: '',    // Category of the expense (user-defined)
    date: getTodayDate(), // Today's local date in YYYY-MM-DD format
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  /**
   * handleChange: Updates form state as user types
   * Updates only the changed field while keeping other fields intact
   */
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  /**
   * handleSubmit: Processes form submission
   * - Validates that description, positive amount, and category are provided
   * - Converts amount string to a number
   * - Calls parent component callback with expense data
   * - Resets form to initial state only on success
   */
  const handleSubmit = async (e) => {
    e.preventDefault() // Prevent page reload
    setError('')

    const description = formData.description.trim()
    const category = formData.category.trim()
    const amount = parseFloat(formData.amount)

    if (!description) {
      setError('Please enter a description.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Please enter an amount greater than 0.')
      return
    }
    if (!category) {
      setError('Please enter a category.')
      return
    }

    setSubmitting(true)
    try {
      await onAddExpense({
        description,
        amount,
        category,
        date: formData.date,
      })
      // Clear form for next entry only after the request succeeds
      setFormData({
        description: '',
        amount: '',
        category: '',
        date: getTodayDate(),
      })
    } catch (err) {
      setError(err.message || 'Failed to add expense. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // Render the form UI
  return (
    <div className="expense-form-container">
      <h2>Add New Expense</h2>
      {/* Form handles the expense submission */}
      <form onSubmit={handleSubmit} className="expense-form">
        {error && <p className="form-error" role="alert">{error}</p>}

        {/* Description field - what the expense was for */}
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <input
            type="text"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g., Lunch at restaurant"
            autoComplete='off'
            required
          />
        </div>

        {/* Amount field - how much was spent */}
        <div className="form-group">
          <label htmlFor="amount">Amount (₦)</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01" // Allow 2 decimal places
            min="0.01" // Backend rejects 0 and negative amounts
            autoComplete='off'
            required
          />
        </div>

        {/* Category field - user can enter any custom category name */}
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <input
            type="text"
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g. Food, Transport, Entertainment"
            autoComplete='off'
            required
          />
        </div>

        {/* Date field - when the expense occurred */}
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        {/* Submit button - triggers form validation and adds expense */}
        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add Expense'}
        </button>
      </form>
    </div>
  )
}
