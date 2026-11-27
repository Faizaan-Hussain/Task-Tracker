import { PRIORITIES } from '../lib/constants'
import { formatShortDate, fromDateKey } from '../lib/dates'
import Icon from './Icon'

export default function History({
  history,
  stats,
  expandedDate,
  onToggleDate,
  onOpenDay,
}) {
  return (
    <section className="panel history-panel" aria-label="Goal history">
      <div className="history-header">
        <div>
          <p className="eyebrow">History</p>
          <h2>Every day, all goals</h2>
        </div>
        <div className="history-stats">
          <span>
            <strong>{stats.total}</strong> set
          </span>
          <span>
            <strong>{stats.completed}</strong> completed
          </span>
          <span>
            <strong>{stats.incomplete}</strong> incomplete
          </span>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          <Icon name="calendar" />
          <p>Your daily goals will be archived here as you add them.</p>
        </div>
      ) : (
        <ul className="history-list">
          {history.map((entry) => {
            const isExpanded = expandedDate === entry.date
            return (
              <li key={entry.date} className="history-entry">
                <button
                  type="button"
                  className="history-day"
                  onClick={() => onToggleDate(entry.date)}
                  aria-expanded={isExpanded}
                >
                  <span className="history-date">
                    <Icon name="calendar" />
                    {formatShortDate(fromDateKey(entry.date))}
                  </span>
                  <span className="history-summary">
                    <span className="badge complete">{entry.completed} done</span>
                    <span className="badge pending">{entry.incomplete} incomplete</span>
                  </span>
                  <Icon
                    name="chevronDown"
                    className={`history-chevron ${isExpanded ? 'is-open' : ''}`}
                  />
                </button>

                {isExpanded && (
                  <div className="history-detail">
                    <ul className="history-goals">
                      {entry.items.map((goal) => (
                        <li
                          key={goal.id}
                          className={`history-goal ${goal.completed ? 'is-complete' : ''}`}
                        >
                          <Icon name={goal.completed ? 'check' : 'circle'} />
                          <span>{goal.text}</span>
                          <span className={`tag tag-${goal.priority}`}>
                            {PRIORITIES.find((item) => item.value === goal.priority)?.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => onOpenDay(entry.date)}
                    >
                      Open this day
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
