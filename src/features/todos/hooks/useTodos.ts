import { useState, useSyncExternalStore } from 'react'
import { createTodoStore } from '../lib/todoStore'
import type { TodoDraft } from '../types'

type TodoStore = ReturnType<typeof createTodoStore>

function createActions(store: TodoStore) {
  return {
    add(draft: TodoDraft) {
      const todo = { ...draft, id: crypto.randomUUID(), completed: false, createdAt: new Date().toISOString() }
      store.change((todos) => [todo, ...todos])
    },
    update(id: string, draft: TodoDraft) {
      store.change((todos) => todos.map((todo) => (todo.id === id ? { ...todo, ...draft } : todo)))
    },
    toggle(id: string) {
      store.change((todos) => todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)))
    },
    remove(id: string) {
      store.change((todos) => todos.filter((todo) => todo.id !== id), 'Görev silindi.')
    },
    clearCompleted() {
      store.change((todos) => todos.filter((todo) => !todo.completed), 'Tamamlanan görevler silindi.')
    },
    clearAll() {
      store.change(() => [], 'Tüm görevler silindi.')
    },
  }
}

export function useTodos() {
  const [{ store, actions }] = useState(() => {
    const store = createTodoStore()
    return { store, actions: createActions(store) }
  })
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return { ...state, store, actions }
}
