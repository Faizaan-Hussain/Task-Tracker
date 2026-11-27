import { useEffect, useMemo, useState } from 'react'
import Calendar from './components/Calendar'
import History from './components/History'
import Icon from './components/Icon'
import { createId, FILTERS, PRIORITIES } from './lib/constants'
import {
  addDays,
  addMonths,
  formatFullDate,
  formatShortDate,
  fromDateKey,
  monthStart,
  toDateKey,
} from './lib/dates'
import { loadGoals, loadTheme, saveGoals, saveTheme } from './lib/storage'
import './App.css'

function App() {
  const [goals, setGoals] = useState(loadGoals)
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [viewMonth, setViewMonth] = useState(() => monthStart(new Date()))
  const [draft, setDraft] = useState('')
  const [priority, setPriority] = useState('medium')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [expandedDate, setExpandedDate] = useState(null)
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => {
    saveGoals(goals)
  }, [goals])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  const selectedKey = toDateKey(selectedDate)
  const isToday = selectedKey === toDateKey(new Date())

  const dayGoals = useMemo(
    () => goals.filter((goal) => goal.date === selectedKey),
    [goals, selectedKey],
  )

  const counts = useMemo(
    () => ({
      all: dayGoals.length,
      active: dayGoals.filter((goal) => !goal.completed).length,
      completed: dayGoals.filter((goal) => goal.completed).length,
    }),
    [dayGoals],
  )

  const visibleGoals = useMemo(() => {
    if (filter === 'all') return dayGoals
    return dayGoals.filter((goal) => (filter === 'active' ? !goal.completed : goal.completed))
  }, [dayGoals, filter])

  const history = useMemo(() => {
    const byDate = new Map()
    for (const goal of goals) {
      const entry = byDate.get(goal.date) ?? {
        date: goal.date,
        items: [],
        completed: 0,
        incomplete: 0,
      }
      entry.items.push(goal)
      if (goal.completed) entry.completed += 1
      else entry.incomplete += 1
      byDate.set(goal.date, entry)
    }
    return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date))
  }, [goals])

  const stats = useMemo(
    () =>
      history.reduce(
        (totals, entry) => ({
          total: totals.total + entry.items.length,
          completed: totals.completed + entry.completed,
          incomplete: totals.incomplete + entry.incomplete,
        }),
        { total: 0, completed: 0, incomplete: 0 },
      ),
    [history],
  )

  const progress = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100)

  const emptyMessage =
    filter === 'active'
      ? { title: 'All caught up!', body: 'No open goals left for this day.' }
      : filter === 'completed'
        ? { title: 'Nothing done yet', body: 'Completed goals for this day will show up here.' }
        : { title: 'No goals for this day', body: 'Add a goal above to plan this date.' }

  function selectDate(date) {
    setSelectedDate(date)
    setViewMonth(monthStart(date))
    setEditingId(null)
    setFilter('all')
  }

  function shiftDay(amount) {
    selectDate(addDays(selectedDate, amount))
  }

  function shiftMonth(amount) {
    setViewMonth((current) => addMonths(current, amount))
  }

  function goToday() {
    selectDate(new Date())
  }

  function openHistoryDay(dateKey) {
    selectDate(fromDateKey(dateKey))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function addGoal(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return

    setGoals((current) => [
      {
        id: createId(),
        text,
        date: selectedKey,
        completed: false,
        priority,
        createdAt: Date.now(),
      },
      ...current,
    ])
    setDraft('')
  }

  function toggleGoal(id) {
    setGoals((current) =>
      current.map((goal) =>
        goal.id === id ? { ...goal, completed: !goal.completed } : goal,
      ),
    )
  }

  function removeGoal(id) {
    setGoals((current) => current.filter((goal) => goal.id !== id))
    if (editingId === id) cancelEdit()
  }

  function clearCompleted() {
    const completedIds = new Set(
      dayGoals.filter((goal) => goal.completed).map((goal) => goal.id),
    )
    setGoals((current) => current.filter((goal) => !completedIds.has(goal.id)))
    if (completedIds.has(editingId)) cancelEdit()
  }

  function startEdit(goal) {
    setEditingId(goal.id)
    setEditText(goal.text)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditText('')
  }

  function saveEdit(event) {
    event.preventDefault()
    const text = editText.trim()
    if (text) {
      setGoals((current) =>
        current.map((goal) => (goal.id === editingId ? { ...goal, text } : goal)),
      )
    }
    cancelEdit()
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="check" />
          </span>
          <div>
            <p className="eyebrow">Daily goals &amp; history</p>
            <h1>Task Tracker</h1>
          </div>
        </div>
        <button
          type="button"
          className="icon-button theme-toggle"
          onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </header>

      <section className="panel day-panel" aria-label="Selected day">
        <div className="day-nav">
          <button
            type="button"
            className="icon-button"
            onClick={() => shiftDay(-1)}
            aria-label="Previous day"
            title="Previous day"
          >
            <Icon name="chevronLeft" />
          </button>
          <div className="day-title">
            <p className="eyebrow">{isToday ? 'Today' : 'Selected day'}</p>
            <h2>{formatFullDate(selectedDate)}</h2>
            <p className="day-subtitle">
              {counts.all} {counts.all === 1 ? 'goal' : 'goals'} set for this day
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={() => shiftDay(1)}
            aria-label="Next day"
            title="Next day"
          >
            <Icon name="chevronRight" />
          </button>
        </div>
        {!isToday && (
          <button type="button" className="text-button today-jump" onClick={goToday}>
            Back to today
          </button>
        )}
      </section>

      <Calendar
        viewMonth={viewMonth}
        selectedDate={selectedDate}
        goals={goals}
        onSelectDate={selectDate}
        onPrevMonth={() => shiftMonth(-1)}
        onNextMonth={() => shiftMonth(1)}
        onToday={goToday}
      />

      <section className="panel composer" aria-label="Add a goal for the selected day">
        <form className="composer-form" onSubmit={addGoal}>
          <label className="sr-only" htmlFor="new-goal">
            New goal
          </label>
          <input
            id="new-goal"
            type="text"
            placeholder={`Goal for ${isToday ? 'today' : formatShortDate(selectedDate)}...`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={200}
            autoComplete="off"
          />
          <label className="sr-only" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            className="priority-select"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {PRIORITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <button type="submit" className="primary-button">
            <Icon name="plus" />
            <span>Add goal</span>
          </button>
        </form>
      </section>

      <section className="panel overview" aria-label="Progress for the selected day">
        <div className="overview-top">
          <div>
            <p className="eyebrow">This day&apos;s progress</p>
            <p className="overview-count">
              <strong>{counts.completed}</strong> of <strong>{counts.all}</strong> goals done
            </p>
          </div>
          <span className="progress-value">{progress}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Goals completed on the selected day"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </section>

      <section className="panel tasks-panel" aria-label="Goals for the selected day">
        <div className="toolbar">
          <div className="filters" role="group" aria-label="Filter goals">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`filter ${filter === item.id ? 'is-active' : ''}`}
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
              >
                {item.label}
                <span className="filter-count">{counts[item.id]}</span>
              </button>
            ))}
          </div>
          {counts.completed > 0 && (
            <button type="button" className="text-button" onClick={clearCompleted}>
              Clear done
            </button>
          )}
        </div>

        {visibleGoals.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name={filter === 'completed' ? 'check' : 'sparkle'} />
            </span>
            <h2>{emptyMessage.title}</h2>
            <p>{emptyMessage.body}</p>
          </div>
        ) : (
          <ul className="task-list">
            {visibleGoals.map((goal) => {
              const priorityLabel = PRIORITIES.find((item) => item.value === goal.priority)?.label
              const addedOn = new Intl.DateTimeFormat(undefined, {
                month: 'short',
                day: 'numeric',
              }).format(new Date(goal.createdAt))

              return (
                <li key={goal.id} className={`task-item ${goal.completed ? 'is-complete' : ''}`}>
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={goal.completed}
                      onChange={() => toggleGoal(goal.id)}
                    />
                    <span className="checkbox-visual">
                      <Icon name="check" />
                    </span>
                    <span className="sr-only">
                      Mark &ldquo;{goal.text}&rdquo; as {goal.completed ? 'incomplete' : 'complete'}
                    </span>
                  </label>

                  <div className="task-content">
                    {editingId === goal.id ? (
                      <form className="edit-form" onSubmit={saveEdit}>
                        <label className="sr-only" htmlFor={`edit-${goal.id}`}>
                          Edit goal
                        </label>
                        <input
                          id={`edit-${goal.id}`}
                          type="text"
                          value={editText}
                          onChange={(event) => setEditText(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Escape') cancelEdit()
                          }}
                          maxLength={200}
                          autoFocus
                        />
                        <button type="submit" className="small-button">
                          Save
                        </button>
                        <button type="button" className="small-button ghost" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <p className="task-text">{goal.text}</p>
                        <p className="task-meta">
                          <span className={`tag tag-${goal.priority}`}>{priorityLabel}</span>
                          <span>Set {addedOn}</span>
                        </p>
                      </>
                    )}
                  </div>

                  {editingId !== goal.id && (
                    <div className="task-actions">
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => startEdit(goal)}
                        aria-label={`Edit ${goal.text}`}
                        title="Edit goal"
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        type="button"
                        className="icon-button danger"
                        onClick={() => removeGoal(goal.id)}
                        aria-label={`Delete ${goal.text}`}
                        title="Delete goal"
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <History
        history={history}
        stats={stats}
        expandedDate={expandedDate}
        onToggleDate={(date) => setExpandedDate((current) => (current === date ? null : date))}
        onOpenDay={openHistoryDay}
      />

      <footer className="app-footer">
        Saved in this browser · {stats.total} {stats.total === 1 ? 'goal' : 'goals'} across{' '}
        {history.length} {history.length === 1 ? 'day' : 'days'}
      </footer>
    </div>
  )
}

export default App
