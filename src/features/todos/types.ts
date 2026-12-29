import type { z } from 'zod'
import type { todoSchema } from './lib/todoSchema'

// Görev tipi, doğrulama şemasından türetilir; ikisi birbirinden ayrışamaz.
export type Todo = z.infer<typeof todoSchema>
export type TodoCategory = Todo['category']
export type TodoPriority = Todo['priority']

// Kullanıcının formda doldurduğu alanlar.
export type TodoDraft = Pick<Todo, 'title' | 'description' | 'dueDate' | 'priority' | 'category'>

export type StatusFilter = 'all' | 'active' | 'completed'
export type DateFilter = 'all' | 'upcoming' | 'overdue'
export type TodoSort = 'newest' | 'dueDate' | 'priority'

export interface TodoFilters {
  search: string
  status: StatusFilter
  category: TodoCategory | 'all'
  date: DateFilter
  sort: TodoSort
}
