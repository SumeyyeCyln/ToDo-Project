import { useState, useSyncExternalStore } from 'react'
import { createTodoStore } from '../lib/todoStore'

export function useTodos() {
  const [store] = useState(createTodoStore)
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return { ...state, store }
}
