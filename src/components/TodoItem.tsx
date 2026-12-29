import type { Todo } from '../interfaces/Todo'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onEdit: (todo: Todo) => void
  onDelete: (id: string) => void
}

const priorityLabels: Record<Todo['priority'], string> = {
  low: 'Düşük',
  medium: 'Orta',
  high: 'Yüksek',
}

// Tarihi Türkçe biçimde gösterir.
function formatDate(date: string) {
  if (!date) return 'Tarih yok'
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

// Görevin son tarihine göre gecikme veya yaklaşma etiketini belirler.
function getDueLabel(date: string, completed: boolean) {
  if (!date) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(`${date}T00:00:00`)
  const dayDifference = Math.round((due.getTime() - today.getTime()) / 86_400_000)

  if (!completed && dayDifference < 0) return { label: 'Gecikti', className: 'due-overdue' }
  if (dayDifference === 0) return { label: 'Bugün', className: 'due-today' }
  if (dayDifference === 1) return { label: 'Yarın', className: 'due-upcoming' }
  return null
}

// Görev kartını ve tamamlama, düzenleme, silme kontrollerini gösterir.
function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const dueLabel = getDueLabel(todo.dueDate, todo.completed)

  return (
    <article className={`todo-item ${todo.completed ? 'todo-completed' : ''}`}>
      <button
        className="check-button"
        type="button"
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? 'Görevi aktif olarak işaretle' : 'Görevi tamamlandı olarak işaretle'}
      >
        {todo.completed ? '✓' : ''}
      </button>

      <div className="todo-content">
        <div className="todo-title-row">
          <h3>{todo.title}</h3>
          <span className={`priority priority-${todo.priority}`}>{priorityLabels[todo.priority]}</span>
        </div>
        <span className="category-tag">{todo.category}</span>
        {todo.description && <p>{todo.description}</p>}
        <div className="todo-meta">
          <span aria-hidden="true">◷</span>
          <span>{formatDate(todo.dueDate)}</span>
          {dueLabel && <span className={`due-label ${dueLabel.className}`}>{dueLabel.label}</span>}
        </div>
      </div>

      <div className="todo-actions">
        <button type="button" onClick={() => onEdit(todo)} aria-label={`${todo.title} görevini düzenle`}>Düzenle</button>
        <button className="delete-button" type="button" onClick={() => onDelete(todo.id)} aria-label={`${todo.title} görevini sil`}>Sil</button>
      </div>
    </article>
  )
}

export default TodoItem
