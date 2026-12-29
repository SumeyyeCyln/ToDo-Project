import { formatDate } from '../../../shared/lib/date'
import { PRIORITY_LABELS } from '../constants'
import { getDueStatus, type DueStatus } from '../lib/dueStatus'
import type { Todo } from '../types'

const dueLabels: Partial<Record<DueStatus, string>> = { overdue: 'Gecikti', today: 'Bugün', tomorrow: 'Yarın' }

interface TodoItemProps {
  todo: Todo
  today: string
  onToggle: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function TodoItem({ todo, today, onToggle, onEdit, onDelete }: TodoItemProps) {
  const dueStatus = todo.completed ? null : getDueStatus(todo.dueDate, today)
  const dueLabel = dueStatus && dueLabels[dueStatus]

  return (
    <article className={`todo-item ${todo.completed ? 'todo-completed' : ''}`}>
      <button
        className="check-button"
        type="button"
        onClick={() => onToggle(todo.id)}
        aria-pressed={todo.completed}
        aria-label={`${todo.title} tamamlandı`}
      >
        {todo.completed ? '✓' : ''}
      </button>

      <div className="todo-content">
        <div className="todo-title-row">
          <h3>{todo.title}</h3>
          <span className={`tag priority-${todo.priority}`}>{PRIORITY_LABELS[todo.priority]}</span>
        </div>
        <span className="tag">{todo.category}</span>
        {todo.description && <p>{todo.description}</p>}
        <div className="todo-meta">
          <span aria-hidden="true">◷</span>
          <span>{todo.dueDate ? formatDate(todo.dueDate) : 'Tarih yok'}</span>
          {dueLabel && <span className={`tag due-${dueStatus}`}>{dueLabel}</span>}
        </div>
      </div>

      <div className="todo-actions">
        <button className="button" type="button" onClick={() => onEdit(todo.id)} aria-label={`${todo.title} görevini düzenle`}>Düzenle</button>
        <button className="button danger" type="button" onClick={() => onDelete(todo.id)} aria-label={`${todo.title} görevini sil`}>Sil</button>
      </div>
    </article>
  )
}

export default TodoItem
