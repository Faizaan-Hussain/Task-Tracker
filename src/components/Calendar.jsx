import { useMemo } from 'react'
import { formatDayLabel, formatMonth, monthGrid, toDateKey, WEEKDAYS } from '../lib/dates'
import Icon from './Icon'

export default function Calendar({
  viewMonth,
  selectedDate,
  goals,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onToday,
}) {
  const dayStats = useMemo(() => {
    const stats = new Map()
    for (const goal of goals) {
      const entry = stats.get(goal.date) ?? { total: 0, completed: 0, incomplete: 0 }
      entry.total += 1
      if (goal.completed) entry.completed += 1
      else entry.incomplete += 1
      stats.set(goal.date, entry)
    }
    return stats
  }, [goals])

  const days = useMemo(() => monthGrid(viewMonth), [viewMonth])
  const todayKey = toDateKey(new Date())
  const selectedKey = toDateKey(selectedDate)

  return (
    <section className="panel calendar-panel" aria-label="Calendar">
      <div className="calendar-header">
        <div>
          <p className="eyebrow">Calendar</p>
          <h2>{formatMonth(viewMonth)}</h2>
        </div>
        <div className="calendar-controls">
          <button
            type="button"
            className="icon-button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            title="Previous month"
          >
            <Icon name="chevronLeft" />
          </button>
          <button type="button" className="today-button" onClick={onToday}>
            Today
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onNextMonth}
            aria-label="Next month"
            title="Next month"
          >
            <Icon name="chevronRight" />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((label) => (
          <span key={label} className="weekday" aria-hidden="true">
            {label}
          </span>
        ))}
        {days.map((date) => {
          const key = toDateKey(date)
          const stats = dayStats.get(key)
          const classes = [
            'calendar-day',
            key === selectedKey ? 'is-selected' : '',
            key === todayKey ? 'is-today' : '',
            date.getMonth() === viewMonth.getMonth() &&
            date.getFullYear() === viewMonth.getFullYear()
              ? ''
              : 'is-other-month',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={key}
              type="button"
              className={classes}
              onClick={() => onSelectDate(date)}
              aria-pressed={key === selectedKey}
              aria-label={`${formatDayLabel(date)}, ${
                stats
                  ? `${stats.completed} completed, ${stats.incomplete} incomplete goals`
                  : 'no goals'
              }`}
            >
              <span className="day-number">{date.getDate()}</span>
              {stats && stats.total > 0 && (
                <span className="day-markers" aria-hidden="true">
                  {stats.completed > 0 && <i className="marker complete" />}
                  {stats.incomplete > 0 && <i className="marker pending" />}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="calendar-legend">
        <span>
          <i className="legend-dot complete" /> completed
        </span>
        <span>
          <i className="legend-dot pending" /> incomplete
        </span>
      </div>
    </section>
  )
}
