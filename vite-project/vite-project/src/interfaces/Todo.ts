// Liste filtreleri, görev kategorileri ve sıralama seçenekleri.
export type TodoFilter = 'all' | 'active' | 'completed'
export type TodoCategory = 'Kişisel' | 'İş' | 'Eğitim' | 'Alışveriş' | 'Diğer'
export type TodoSort = 'newest' | 'dueDate' | 'priority'

// Uygulamada saklanan bir görevin alanları.
export interface Todo {
  id: string
  title: string
  description: string
  dueDate: string
  priority: 'low' | 'medium' | 'high'
  category: TodoCategory
  completed: boolean
  createdAt: string
}
