import type { z } from 'zod'
import type { todoSchema } from '../lib/todoSchema'

export type TodoFilter = 'all' | 'active' | 'completed'
export type TodoSort = 'newest' | 'dueDate' | 'priority'

// Görev tipi, doğrulama şemasından türetilir; ikisi birbirinden ayrışamaz.
export type Todo = z.infer<typeof todoSchema>
export type TodoCategory = Todo['category']
export type TodoPriority = Todo['priority']

// Kullanıcının formda doldurduğu alanlar.
export type TodoDraft = Pick<Todo, 'title' | 'description' | 'dueDate' | 'priority' | 'category'>
