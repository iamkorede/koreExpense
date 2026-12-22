// Import CSS stylesheet
import '../styles/ExpenseList.css'

// Define color mapping for expense categories
const DEFAULT_COLORS = {
  'food': '#FF6B6B',
  'transport': '#4ECDC4',
  'entertainment': '#FFE66D',
  'shopping': '#FF85C0',
  'health': '#95E1D3',
  'utilities': '#A8E6CF',
  'other': '#C7CEEA'
}

const DARK_TEXT_CATEGORIES = new Set(['entertainment', 'health', 'utilities', 'other'])

/**
 * ExpenseList Component
 * Displays all expenses in reverse chronological order (newest first)
 * Props:
 *   - expenses: Array of expense objects to display
 *   - onDeleteExpense: Callback function to delete an expense
 *   - loading: Whether expenses are currently loading
 */
export default function ExpenseList({ expenses, onDeleteExpense, loading = false }) {
  /**
   * getCategoryColor: Returns the color for a given category
   * If category is not in DEFAULT_COLORS, returns a neutral gray
   */
  const getCategoryColor = (categoryName) => {
    const key = (categoryName || 'Other').trim().toLowerCase()
    return DEFAULT_COLORS[key] || '#7B8794'
  }

  const getCategoryTextColor = (categoryName) => {
    const key = (categoryName || 'Other').trim().toLowerCase()
    return DARK_TEXT_CATEGORIES.has(key) ? '#1f2937' : '#ffffff'
  }

  // Format date safely without timezone day-shift for YYYY-MM-DD / UTC midnight strings
  const formatDate = (dateValue) => {
    const parsed = new Date(dateValue)
    if (Number.isNaN(parsed.getTime())) return ''
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    })
  }

  // Sort expenses by date in descending order (newest first)
  const sortedExpenses = [...expenses].sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  )

  // Render the expense list
  return (
    <div className="expense-list-container">
      <h2>Transactions</h2>
      {/* Show loading / empty state or expense list */}
      {loading ? (
        <div className="empty-state">
          <p>Loading expenses…</p>
        </div>
      ) : sortedExpenses.length === 0 ? (
        <div className="empty-state">
          <p>No Expenses yet</p>
          <p className="text-small">Add your first expense to get started</p>
        </div>
      ) : (
        <div className="expense-list">
          {/* Map through sorted expenses and render each one */}
          {sortedExpenses.map(expense => {
            const category = (expense.category || 'Other').trim() || 'Other'
            const categoryColor = getCategoryColor(category)
            const textColor = getCategoryTextColor(category)
            const amount = Number(expense.amount) || 0
            return (
              <div key={expense.id} className="expense-item">
                {/* Category badge with first letter */}
                <div
                  className="expense-icon"
                  style={{ backgroundColor: categoryColor, color: textColor }}
                >
                  {category.charAt(0).toUpperCase()}
                </div>
                {/* Expense details: description and amount */}
                <div className="expense-details">
                  <div className="expense-header">
                    <p className="expense-description">{expense.description}</p>
                    <p className="expense-amount">₦{amount.toFixed(2)}</p>
                  </div>
                  {/* Category and date information */}
                  <div className="expense-footer">
                    <span className="expense-category">{category}</span>
                    <span className="expense-date">
                      {formatDate(expense.date)}
                    </span>
                  </div>
                </div>
                {/* Delete button - removes expense from list */}
                <button
                  className="delete-btn"
                  onClick={() => onDeleteExpense(expense.id)}
                  title="Delete expense"
                >
                  Delete
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}