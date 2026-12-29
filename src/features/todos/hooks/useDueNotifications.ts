import { useEffect, useState } from 'react'
import { showNotification } from '../../../shared/lib/notify'
import { readItem, writeItem } from '../../../shared/lib/safeStorage'
import type { Todo } from '../types'

const NOTIFIED_KEY = 'todo-project-notified'
export type ReminderPermission = NotificationPermission | 'unsupported'

function loadNotified(): string[] {
  try {
    const value: unknown = JSON.parse(readItem(NOTIFIED_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

// Uygulama açıkken, son tarihi bugün olan her görev için bir kez bildirim gösterir.
export function useDueNotifications(todos: Todo[], today: string) {
  const [permission, setPermission] = useState<ReminderPermission>(() => (
    'Notification' in window ? Notification.permission : 'unsupported'
  ))

  useEffect(() => {
    if (permission !== 'granted') return
    // Geçmiş günlerin kayıtları burada elenir; liste sonsuza dek büyümez.
    const notified = new Set(loadNotified().filter((key) => key.endsWith(`:${today}`)))
    const pending = todos.filter((todo) => (
      !todo.completed && todo.dueDate === today && !notified.has(`${todo.id}:${today}`)
    ))
    for (const todo of pending) {
      if (!showNotification('Bugünkü görev', `${todo.title} görevinin son tarihi bugün.`)) return
      notified.add(`${todo.id}:${today}`)
    }
    if (pending.length) writeItem(NOTIFIED_KEY, JSON.stringify([...notified]))
  }, [todos, today, permission])

  const requestPermission = async () => setPermission(await Notification.requestPermission())

  return { permission, requestPermission }
}
