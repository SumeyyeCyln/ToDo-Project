import { useEffect, useMemo, useState } from 'react'
import StorageAlert from '../components/StorageAlert'
import TodoForm from '../components/TodoForm'
import TodoItem from '../components/TodoItem'
import UndoToast from '../components/UndoToast'
import { useTodos } from '../hooks/useTodos'
import type { TodoCategory, TodoDraft, TodoFilter, TodoSort } from '../interfaces/Todo'
import { showNotification } from '../lib/notify'
import { readItem, writeItem } from '../lib/safeStorage'
import { CATEGORIES } from '../lib/todoSchema'

const THEME_STORAGE_KEY = 'todo-project-theme'
const NOTIFIED_STORAGE_KEY = 'todo-project-notified'
type Theme = 'light' | 'dark'

// Yerel tarihi tarih filtrelerinde kullanılacak YYYY-AA-GG biçimine çevirir.
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Oluşturulan JSON veya CSV içeriğini indirilebilir dosya olarak sunar.
function downloadFile(content: string, fileName: string, mimeType: string) {
  const file = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

// CSV hücrelerini tırnaklar ve elektronik tablo formülü olarak çalışmasını önler.
function escapeCsvCell(value: string) {
  const safeValue = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value
  return `"${safeValue.replaceAll('"', '""')}"`
}

// Aynı görev için aynı tarih bildiriminin tekrar gösterilmesini önler.
function loadNotifiedIds() {
  try {
    const parsedIds: unknown = JSON.parse(readItem(NOTIFIED_STORAGE_KEY) ?? '[]')
    return Array.isArray(parsedIds) && parsedIds.every((id): id is string => typeof id === 'string')
      ? parsedIds
      : []
  } catch {
    return []
  }
}

// Görev listesini, filtreleri, tema ayarını ve bildirimleri yöneten ana sayfa.
function TodoPage() {
  const { todos, undo, notice, backup, store } = useTodos()
  // Kopya yerine kimlik tutulur; form açıkken listede yapılan değişiklik kaybolmaz.
  const [editingId, setEditingId] = useState<string | null>(null)
  const editingTodo = todos.find((todo) => todo.id === editingId) ?? null
  const [filter, setFilter] = useState<TodoFilter>('all')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<TodoCategory | 'all'>('all')
  const [dateFilter, setDateFilter] = useState<'all' | 'upcoming' | 'overdue'>('all')
  const [sort, setSort] = useState<TodoSort>('newest')
  const [theme, setTheme] = useState<Theme>(() => (
    readItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  ))
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() => (
    'Notification' in window ? Notification.permission : 'unsupported'
  ))

  useEffect(() => {
    writeItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  // Uygulama açıkken, son tarihi bugün olan görevler için izinli bildirim gönderir.
  useEffect(() => {
    if (notificationPermission !== 'granted' || !('Notification' in window)) return
    const notifyDueTasks = () => {
      const today = getLocalDateString()
      const notified = new Set(loadNotifiedIds())
      const dueToday = todos.filter((todo) => !todo.completed && todo.dueDate === today)
      const newNotifications = dueToday.filter((todo) => !notified.has(`${todo.id}:${todo.dueDate}`))

      for (const todo of newNotifications) {
        if (!showNotification('Bugünkü görev', `${todo.title} görevinin son tarihi bugün.`)) return
        notified.add(`${todo.id}:${todo.dueDate}`)
      }

      if (newNotifications.length) {
        writeItem(NOTIFIED_STORAGE_KEY, JSON.stringify([...notified]))
      }
    }

    notifyDueTasks()
    const intervalId = window.setInterval(notifyDueTasks, 60_000)
    return () => window.clearInterval(intervalId)
  }, [todos, notificationPermission])

  const submitTodo = (draft: TodoDraft) => {
    if (editingTodo) {
      store.change((list) => list.map((todo) => (todo.id === editingTodo.id ? { ...todo, ...draft } : todo)))
      setEditingId(null)
      return
    }
    const newTodo = { ...draft, id: crypto.randomUUID(), completed: false, createdAt: new Date().toISOString() }
    store.change((list) => [newTodo, ...list])
  }

  // Tarayıcıdan görev hatırlatmaları için bildirim izni ister.
  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      setNotificationPermission('unsupported')
      return
    }
    const permission = await Notification.requestPermission()
    setNotificationPermission(permission)
  }

  const toggleTodo = (id: string) => {
    store.change((list) => list.map((todo) => (
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )))
  }

  const deleteTodo = (id: string) => {
    store.change((list) => list.filter((todo) => todo.id !== id), 'Görev silindi.')
  }

  // Arama, seçili filtreler ve sıralamaya göre gösterilecek görevleri hazırlar.
  const visibleTodos = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR')
    const today = getLocalDateString()
    const weekFromToday = new Date()
    weekFromToday.setDate(weekFromToday.getDate() + 7)
    const upcomingLimit = getLocalDateString(weekFromToday)

    return [...todos]
      .filter((todo) => {
        if (filter === 'active') return !todo.completed
        if (filter === 'completed') return todo.completed
        return true
      })
      .filter((todo) => categoryFilter === 'all' || todo.category === categoryFilter)
      .filter((todo) => {
        if (dateFilter === 'upcoming') return !todo.completed && todo.dueDate >= today && todo.dueDate <= upcomingLimit
        if (dateFilter === 'overdue') return !todo.completed && Boolean(todo.dueDate) && todo.dueDate < today
        return true
      })
      .filter((todo) => (
        !normalizedSearch ||
        todo.title.toLocaleLowerCase('tr-TR').includes(normalizedSearch) ||
        todo.description.toLocaleLowerCase('tr-TR').includes(normalizedSearch) ||
        todo.category.toLocaleLowerCase('tr-TR').includes(normalizedSearch)
      ))
      .sort((a, b) => {
        if (sort === 'dueDate') {
          if (!a.dueDate) return b.dueDate ? 1 : 0
          if (!b.dueDate) return -1
          return a.dueDate.localeCompare(b.dueDate)
        }
        if (sort === 'priority') {
          const priorityRank = { high: 0, medium: 1, low: 2 }
          return priorityRank[a.priority] - priorityRank[b.priority]
        }
        return b.createdAt.localeCompare(a.createdAt)
      })
  }, [todos, filter, search, categoryFilter, dateFilter, sort])

  // Görev istatistikleri ve ilerleme yüzdesi.
  const completedCount = todos.filter((todo) => todo.completed).length
  const activeCount = todos.length - completedCount
  const completionPercent = todos.length ? Math.round((completedCount / todos.length) * 100) : 0
  const today = getLocalDateString()
  const weekFromToday = new Date()
  weekFromToday.setDate(weekFromToday.getDate() + 7)
  const upcomingLimit = getLocalDateString(weekFromToday)
  const upcomingCount = todos.filter((todo) => (
    !todo.completed && todo.dueDate >= today && todo.dueDate <= upcomingLimit
  )).length
  const overdueCount = todos.filter((todo) => !todo.completed && todo.dueDate && todo.dueDate < today).length

  // Toplu silme ve dosyaya aktarma işlemleri.
  const clearCompleted = () => {
    store.change((list) => list.filter((todo) => !todo.completed), `${completedCount} tamamlanan görev silindi.`)
  }

  const clearAll = () => {
    if (!window.confirm('Tüm görevler silinsin mi?')) return
    store.change(() => [], 'Tüm görevler silindi.')
  }

  const exportJson = () => {
    downloadFile(
      JSON.stringify(todos, null, 2),
      `gorevler-${getLocalDateString()}.json`,
      'application/json;charset=utf-8',
    )
  }

  const exportCsv = () => {
    const headers = ['Başlık', 'Açıklama', 'Kategori', 'Öncelik', 'Son tarih', 'Durum']
    const rows = todos.map((todo) => [
      todo.title,
      todo.description,
      todo.category,
      todo.priority,
      todo.dueDate,
      todo.completed ? 'Tamamlandı' : 'Aktif',
    ])
    const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(';')).join('\r\n')
    downloadFile(`\uFEFF${csv}`, `gorevler-${getLocalDateString()}.csv`, 'text/csv;charset=utf-8')
  }

  return (
    <main className="app-shell" data-theme={theme}>
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✓</span><span>GörevPaneli</span></div>
        <div className="topbar-actions">
          <span className="today">
            {new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
          </span>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
            aria-label={`${theme === 'light' ? 'Karanlık' : 'Aydınlık'} moda geç`}
            aria-pressed={theme === 'dark'}
          >
            <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            {theme === 'light' ? 'Karanlık mod' : 'Aydınlık mod'}
          </button>
          <button
            className="notification-toggle"
            type="button"
            onClick={enableNotifications}
            disabled={notificationPermission === 'granted' || notificationPermission === 'denied' || notificationPermission === 'unsupported'}
            title={notificationPermission === 'denied' ? 'Bildirim izni tarayıcı ayarlarından açılabilir' : undefined}
          >
            {notificationPermission === 'granted'
              ? 'Bildirimler açık'
              : notificationPermission === 'denied'
                ? 'Bildirim izni kapalı'
                : notificationPermission === 'unsupported'
                  ? 'Bildirim desteklenmiyor'
                  : 'Hatırlatıcıları aç'}
          </button>
        </div>
      </header>

      {notice && (
        <StorageAlert
          notice={notice}
          onDownloadBackup={backup ? () => downloadFile(backup, 'gorevler-yedek.json', 'application/json') : undefined}
          onDismiss={store.dismissNotice}
        />
      )}

      <section className="dashboard">
        <aside className="sidebar">
          <div className="stats">
            <div><span className="stat-label">Toplam</span><strong>{todos.length}</strong></div>
            <div><span className="stat-label">Yaklaşan</span><strong>{upcomingCount}</strong></div>
            <div><span className="stat-label">Geciken</span><strong>{overdueCount}</strong></div>
          </div>
          <div className="secondary-stats">
            <span>{activeCount} aktif</span>
            <span>{completedCount} tamamlandı</span>
          </div>

          <TodoForm
            key={editingTodo?.id ?? 'new-todo'}
            editingTodo={editingTodo}
            onSubmit={submitTodo}
            onCancel={() => setEditingId(null)}
          />
        </aside>

        <section className="todo-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">Görevlerim</span><h1>Günlük planım</h1></div>
            <div
              className="completion-ring"
              role="progressbar"
              aria-label="Tamamlanan görev oranı"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionPercent}
              aria-valuetext={`${todos.length} görevden ${completedCount} tanesi tamamlandı`}
              style={{
                background: `conic-gradient(var(--progress-fill) ${completionPercent}%, var(--progress-track) 0)`,
              }}
            >
              <strong>{completionPercent}%</strong><span>tamamlandı</span>
            </div>
          </div>

          <div className="list-actions">
            <button type="button" onClick={exportJson} disabled={!todos.length}>JSON dışa aktar</button>
            <button type="button" onClick={exportCsv} disabled={!todos.length}>CSV dışa aktar</button>
            <button type="button" onClick={clearCompleted} disabled={!completedCount}>Tamamlananları temizle</button>
            <button className="delete-button" type="button" onClick={clearAll} disabled={!todos.length}>Tüm görevleri sil</button>
          </div>

          <div className="toolbar">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Görevlerde ara..." aria-label="Görevlerde ara" />
            </label>
            <div className="filters" role="group" aria-label="Görev filtreleri">
              {([
                ['all', 'Tümü'],
                ['active', 'Aktif'],
                ['completed', 'Tamamlanan'],
              ] as [TodoFilter, string][]).map(([value, label]) => (
                <button key={value} className={filter === value ? 'active' : ''} aria-pressed={filter === value} type="button" onClick={() => setFilter(value)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="list-filters">
            <label>
              Kategori
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as TodoCategory | 'all')}>
                <option value="all">Tüm kategoriler</option>
                {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Tarih
              <select value={dateFilter} onChange={(event) => setDateFilter(event.target.value as 'all' | 'upcoming' | 'overdue')}>
                <option value="all">Tüm tarihler</option>
                <option value="upcoming">Önümüzdeki 7 gün</option>
                <option value="overdue">Gecikenler</option>
              </select>
            </label>
            <label>
              Sırala
              <select value={sort} onChange={(event) => setSort(event.target.value as TodoSort)}>
                <option value="newest">En yeni</option>
                <option value="dueDate">Son tarihe göre</option>
                <option value="priority">Önceliğe göre</option>
              </select>
            </label>
          </div>

          <div className="todo-list">
            {visibleTodos.length ? visibleTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onEdit={(item) => setEditingId(item.id)}
                onDelete={deleteTodo}
              />
            )) : (
              <div className="empty-state">
                <span>✓</span>
                <h2>{todos.length ? 'Görev bulunamadı' : 'Planın bugün boş'}</h2>
                <p>{todos.length ? 'Arama veya filtreyi değiştirmeyi dene.' : 'Sol taraftaki formdan ilk görevinizi ekleyin.'}</p>
              </div>
            )}
          </div>
        </section>
      </section>
      {undo && <UndoToast label={undo.label} onUndo={store.undo} onDismiss={store.dismissUndo} />}
    </main>
  )
}

export default TodoPage
