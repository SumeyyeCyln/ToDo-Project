import type { TodoCategory, TodoPriority } from './types'

export const CATEGORIES = ['Kişisel', 'İş', 'Eğitim', 'Alışveriş', 'Diğer'] as const
export const DEFAULT_CATEGORY: TodoCategory = 'Kişisel'

export const PRIORITIES = ['low', 'medium', 'high'] as const
export const PRIORITY_LABELS: Record<TodoPriority, string> = { low: 'Düşük', medium: 'Orta', high: 'Yüksek' }

export const TITLE_MAX = 80
export const DESCRIPTION_MAX = 240
export const UPCOMING_DAYS = 7
