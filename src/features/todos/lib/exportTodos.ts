import { PRIORITY_LABELS } from '../constants'
import type { Todo } from '../types'

// Hücreyi tırnaklar ve elektronik tabloda formül olarak çalışmasını önler.
function escapeCsvCell(value: string) {
  const safeValue = /^\s*[=+\-@]/.test(value) ? `'${value}` : value
  return `"${safeValue.replaceAll('"', '""')}"`
}

export function toCsv(todos: Todo[]): string {
  const rows = todos.map((todo) => [
    todo.title,
    todo.description,
    todo.category,
    PRIORITY_LABELS[todo.priority],
    todo.dueDate,
    todo.completed ? 'Tamamlandı' : 'Aktif',
  ])
  const table = [['Başlık', 'Açıklama', 'Kategori', 'Öncelik', 'Son tarih', 'Durum'], ...rows]
  // BOM, Excel'in Türkçe karakterleri doğru okuması için gerekir.
  return `\uFEFF${table.map((row) => row.map(escapeCsvCell).join(';')).join('\r\n')}`
}

export function toJson(todos: Todo[]): string {
  return JSON.stringify(todos, null, 2)
}
