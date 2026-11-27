import { PRIORITIES } from './constants'
import { isValidDateKey, toDateKey } from './dates'

const GOALS_KEY = 'task-tracker.goals.v1'
const LEGACY_KEY = 'task-tracker.tasks.v1'
const THEME_KEY = 'task-tracker.theme'

export function loadGoals() {
  try {
    const raw = localStorage.getItem(GOALS_KEY) ?? localStorage.getItem(LEGACY_KEY)
    const stored = JSON.parse(raw)
    if (!Array.isArray(stored)) return []

    const today = toDateKey(new Date())
    return stored
      .filter(
        (goal) =>
          goal && typeof goal.id === 'string' && typeof goal.text === 'string',
      )
      .map((goal) => ({
        id: goal.id,
        text: goal.text,
        date: isValidDateKey(goal.date) ? goal.date : today,
        completed: Boolean(goal.completed),
        priority: PRIORITIES.some((item) => item.value === goal.priority)
          ? goal.priority
          : 'medium',
        createdAt: typeof goal.createdAt === 'number' ? goal.createdAt : Date.now(),
      }))
  } catch {
    return []
  }
}

export function saveGoals(goals) {
  try {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
  } catch {
    // Goals still work for this session if storage is unavailable.
  }
}

export function loadTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Fall through to the system preference.
  }
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // The theme still applies for this session.
  }
}

