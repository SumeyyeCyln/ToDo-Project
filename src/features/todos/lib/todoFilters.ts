import type { Todo, TodoFilters, TodoSort } from '../types'
import { getDueStatus, isUpcoming } from './dueStatus'

const PRIORITY_RANK: Record<Todo['priority'], number> = { high: 0, medium: 1, low: 2 }
const normalize = (value: string) => value.toLocaleLowerCase('tr-TR')

const comparators: Record<TodoSort, (a: Todo, b: Todo) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  // Tarihsiz görevler sona gider.
  dueDate: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
}

export function filterTodos(todos: Todo[], filters: TodoFilters, today: string): Todo[] {
  const search = normalize(filters.search.trim())

  return todos
    .filter((todo) => {
      if (filters.status !== 'all' && todo.completed !== (filters.status === 'completed')) return false
      if (filters.category !== 'all' && todo.category !== filters.category) return false
      if (filters.date === 'upcoming' && (todo.completed || !isUpcoming(todo.dueDate, today))) return false
      if (filters.date === 'overdue' && (todo.completed || getDueStatus(todo.dueDate, today) !== 'overdue')) return false
      return !search || [todo.title, todo.description, todo.category].some((text) => normalize(text).includes(search))
    })
    .sort(comparators[filters.sort])
}

export function getStats(todos: Todo[], today: string) {
  const active = todos.filter((todo) => !todo.completed)
  const completed = todos.length - active.length
  return {
    total: todos.length,
    active: active.length,
    completed,
    upcoming: active.filter((todo) => isUpcoming(todo.dueDate, today)).length,
    overdue: active.filter((todo) => getDueStatus(todo.dueDate, today) === 'overdue').length,
    percent: todos.length ? Math.round((completed / todos.length) * 100) : 0,
  }
}
