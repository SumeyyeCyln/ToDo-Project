import type { Todo } from '../types'
import { listKeys, readItem, writeItem } from '../../../shared/lib/safeStorage'
import { parseTodos } from './todoSchema'

export const STORAGE_KEY = 'todo-project-tasks'
export const BACKUP_PREFIX = `${STORAGE_KEY}-backup-`

export type StorageNotice = 'repaired' | 'backup-failed' | 'save-failed'

export interface TodoState {
  todos: Todo[]
  undo: { label: string; previous: Todo[] } | null
  notice: StorageNotice | null
  // Onarımdan önceki özgün metin; kullanıcı indirebilsin diye tutulur.
  backup: string | null
}

// Aynı içeriği ikinci kez yedeklemez.
function backUp(raw: string): boolean {
  const alreadySaved = listKeys().some((key) => key.startsWith(BACKUP_PREFIX) && readItem(key) === raw)
  return alreadySaved || writeItem(`${BACKUP_PREFIX}${Date.now()}`, raw)
}

// Görevlerin tek kaynağı. Diske yalnızca gerçek bir değişiklikte yazar;
// böylece okunamayan veri, uygulama açıldı diye ezilmez.
export function createTodoStore() {
  let lastRaw: string | null = null
  // Yedek alınamadıysa özgün veriyi korumak için yazma kapatılır.
  let canSave = true
  let state: TodoState = { todos: [], undo: null, notice: null, backup: null }
  const listeners = new Set<() => void>()

  const setState = (next: TodoState) => {
    state = next
    listeners.forEach((listener) => listener())
  }

  const load = (raw: string) => {
    lastRaw = raw
    const { todos, damaged } = parseTodos(raw)
    canSave = !damaged || backUp(raw)
    const notice = !damaged ? null : canSave ? 'repaired' : 'backup-failed'
    setState({ todos, undo: null, notice, backup: damaged ? raw : null })
  }

  const syncFromDisk = () => {
    const raw = readItem(STORAGE_KEY)
    if (raw !== null && raw !== lastRaw) load(raw)
  }

  const commit = (todos: Todo[], undo: TodoState['undo']) => {
    let notice = state.notice
    if (canSave) {
      const raw = JSON.stringify(todos)
      if (writeItem(STORAGE_KEY, raw)) {
        lastRaw = raw
        if (notice === 'save-failed') notice = null
      } else {
        notice = 'save-failed'
      }
    }
    setState({ ...state, todos, undo, notice })
  }

  syncFromDisk()

  return {
    getSnapshot: () => state,

    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY) syncFromDisk()
      }
      listeners.add(listener)
      window.addEventListener('storage', onStorage)
      return () => {
        listeners.delete(listener)
        window.removeEventListener('storage', onStorage)
      }
    },

    // undoLabel verilirse işlem geri alınabilir. Sonraki her değişiklik geri alma hakkını düşürür.
    change(update: (todos: Todo[]) => Todo[], undoLabel?: string) {
      // Kaydedilmemiş değişiklik varken diskteki eski veri belleği ezmemeli.
      if (state.notice !== 'save-failed') syncFromDisk()
      const previous = state.todos
      commit(update(previous), undoLabel ? { label: undoLabel, previous } : null)
    },

    undo() {
      if (state.undo) commit(state.undo.previous, null)
    },

    dismissUndo() {
      if (state.undo) setState({ ...state, undo: null })
    },

    dismissNotice() {
      setState({ ...state, notice: null })
    },
  }
}
