import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Todo } from '../interfaces/Todo'
import { BACKUP_PREFIX, createTodoStore, STORAGE_KEY } from './todoStore'

const todo: Todo = {
  id: '1', title: 'Rapor', description: '', dueDate: '', priority: 'low',
  category: 'İş', completed: false, createdAt: '2026-01-01T10:00:00.000Z',
}
const seed = (value: unknown) => localStorage.setItem(STORAGE_KEY, typeof value === 'string' ? value : JSON.stringify(value))
const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!) as Todo[]
const backups = () => Object.keys(localStorage).filter((key) => key.startsWith(BACKUP_PREFIX))

afterEach(() => vi.restoreAllMocks())

describe('bozuk veri', () => {
  it('sağlam kayıtları korur, özgün metni bir kez yedekler ve üzerine yazmaz', () => {
    const raw = JSON.stringify([todo, null])
    seed(raw)
    createTodoStore()
    const state = createTodoStore().getSnapshot()

    expect(state.todos).toEqual([todo])
    expect(state.notice).toBe('repaired')
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(backups().map((key) => localStorage.getItem(key))).toEqual([raw])
  })

  it('yarım kalmış JSON metnini yedekler', () => {
    seed('[{"id":"1"')
    expect(createTodoStore().getSnapshot()).toMatchObject({ todos: [], backup: '[{"id":"1"' })
    expect(backups()).toHaveLength(1)
  })

  it('eksik alanları tamamlar, yinelenen kimlikleri ayırır', () => {
    seed([{ id: '1', title: 'Eksik' }, todo])
    const { todos } = createTodoStore().getSnapshot()
    expect(todos[0]).toMatchObject({ description: '', priority: 'medium', category: 'Diğer' })
    expect(todos[0].createdAt).toBeTruthy()
    expect(todos[0].id).not.toBe(todos[1].id)
  })

  it('yedek alınamazsa özgün veriye dokunmaz', () => {
    seed('bozuk')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('kota') })
    const store = createTodoStore()
    store.change(() => [todo])
    expect(store.getSnapshot().notice).toBe('backup-failed')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('bozuk')
  })
})

describe('kaydetme', () => {
  it('kota hatasında çökmez, bellekteki değişiklikleri korur ve sonra kaydeder', () => {
    seed([todo])
    const store = createTodoStore()
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('kota') })
    store.change((list) => [{ ...todo, id: '2' }, ...list])
    expect(store.getSnapshot().notice).toBe('save-failed')

    spy.mockRestore()
    store.change((list) => [{ ...todo, id: '3' }, ...list])
    expect(store.getSnapshot().notice).toBeNull()
    expect(saved().map((item) => item.id)).toEqual(['3', '2', '1'])
  })

  it('başka sekmenin yazdığını ezmez', () => {
    seed([todo])
    const store = createTodoStore()
    seed([{ ...todo, id: '2' }, todo])
    store.change((list) => [{ ...todo, id: '3' }, ...list])
    expect(saved().map((item) => item.id)).toEqual(['3', '2', '1'])
  })

  it('storage olayıyla güncellenir', () => {
    const store = createTodoStore()
    const listener = vi.fn()
    store.subscribe(listener)
    seed([todo])
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    expect(listener).toHaveBeenCalled()
    expect(store.getSnapshot().todos).toEqual([todo])
  })
})

it('silmeyi geri alır; araya giren değişiklik geri alma hakkını düşürür', () => {
  seed([todo])
  const store = createTodoStore()
  store.change(() => [], 'Silindi')
  store.undo()
  expect(saved()).toEqual([todo])

  store.change(() => [], 'Silindi')
  store.change((list) => list)
  expect(store.getSnapshot().undo).toBeNull()
})
