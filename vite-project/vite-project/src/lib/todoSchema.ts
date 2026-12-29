import { z } from 'zod'
import type { Todo } from '../interfaces/Todo'

export const CATEGORIES = ['Kişisel', 'İş', 'Eğitim', 'Alışveriş', 'Diğer'] as const

const fields = {
  id: z.string().min(1),
  title: z.string().trim().min(1),
  description: z.string(),
  dueDate: z.union([z.literal(''), z.iso.date()]),
  priority: z.enum(['low', 'medium', 'high']),
  category: z.enum(CATEGORIES),
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
}

export const todoSchema = z.object(fields)

// Başlığı olan bir kaydı atmak yerine bozuk alanlarını varsayılana çeker.
const repairSchema = z.object({
  id: fields.id.catch(() => crypto.randomUUID()),
  title: fields.title,
  description: fields.description.catch(''),
  dueDate: fields.dueDate.catch(''),
  priority: fields.priority.catch('medium'),
  category: fields.category.catch('Diğer'),
  completed: fields.completed.catch(false),
  createdAt: fields.createdAt.catch(() => new Date().toISOString()),
})

export interface ParseResult {
  todos: Todo[]
  // Kurtarılamayan kayıt sayısı.
  skipped: number
  // Veri birebir korunamadıysa true; özgün metin yedeklenmelidir.
  damaged: boolean
}

export function parseTodos(raw: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { todos: [], skipped: 0, damaged: true }
  }
  if (!Array.isArray(data)) return { todos: [], skipped: 0, damaged: true }

  const usedIds = new Set<string>()
  const todos: Todo[] = []
  let damaged = false

  for (const item of data) {
    const strict = todoSchema.safeParse(item)
    const result = strict.success ? strict : repairSchema.safeParse(item)
    if (!strict.success) damaged = true
    if (!result.success) continue

    const todo = result.data
    if (usedIds.has(todo.id)) todo.id = crypto.randomUUID()
    usedIds.add(todo.id)
    todos.push(todo)
  }

  return { todos, skipped: data.length - todos.length, damaged }
}
