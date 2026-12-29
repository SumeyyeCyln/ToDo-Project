import { useId, useState, type FormEvent } from 'react'
import type { Todo, TodoCategory, TodoDraft } from '../interfaces/Todo'
import { CATEGORIES } from '../lib/todoSchema'

interface TodoFormProps {
  editingTodo: Todo | null
  onSubmit: (draft: TodoDraft) => void
  onCancel: () => void
}

// Yeni görev eklemek veya seçili görevi düzenlemek için kullanılan form.
function TodoForm({ editingTodo, onSubmit, onCancel }: TodoFormProps) {
  const [title, setTitle] = useState(editingTodo?.title ?? '')
  const [description, setDescription] = useState(editingTodo?.description ?? '')
  const [dueDate, setDueDate] = useState(editingTodo?.dueDate ?? '')
  const [priority, setPriority] = useState<Todo['priority']>(editingTodo?.priority ?? 'medium')
  const [category, setCategory] = useState<TodoCategory>(editingTodo?.category ?? 'Kişisel')
  const [titleError, setTitleError] = useState('')
  const errorId = useId()

  // Form verisini kontrol eder, kaydeder ve alanları yeni görev için temizler.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setTitleError('Başlık boş olamaz.')
      return
    }

    onSubmit({ title: cleanTitle, description: description.trim(), dueDate, priority, category })

    setTitle('')
    setDescription('')
    setDueDate('')
    setPriority('medium')
    setCategory('Kişisel')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{editingTodo ? 'Kaydı Düzenle' : 'Yeni Görev'}</span>
          <h2>{editingTodo ? 'Görevi güncelle' : 'Görev oluştur'}</h2>
        </div>
        {editingTodo && (
          <button className="icon-button cancel-button" type="button" onClick={onCancel} aria-label="Düzenlemeyi iptal et">✕</button>
        )}
      </div>

      <label>
        Görev başlığı
        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            setTitleError('')
          }}
          placeholder="Örn. Proje sunumunu hazırla"
          maxLength={80}
          autoFocus={Boolean(editingTodo)}
          required
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? errorId : undefined}
        />
      </label>
      {titleError && <p className="field-error" id={errorId} role="alert">{titleError}</p>}

      <label>
        Açıklama
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Göreve ait kısa notlar..."
          maxLength={240}
          rows={4}
        />
      </label>

      <div className="form-row">
        <label>
          Son tarih
          <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </label>
        <label>
          Öncelik
          <select value={priority} onChange={(event) => setPriority(event.target.value as Todo['priority'])}>
            <option value="low">Düşük</option>
            <option value="medium">Orta</option>
            <option value="high">Yüksek</option>
          </select>
        </label>
      </div>

      <label>
        Kategori
        <select value={category} onChange={(event) => setCategory(event.target.value as TodoCategory)}>
          {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>

      <button className="primary-button" type="submit">
        {editingTodo ? 'Değişiklikleri kaydet' : 'Görev ekle'}
      </button>
    </form>
  )
}

export default TodoForm
