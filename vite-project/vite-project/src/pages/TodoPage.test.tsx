import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import TodoPage from './TodoPage'

afterEach(() => vi.unstubAllGlobals())

async function addTask(title: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Görev başlığı'), title)
  await user.click(screen.getByRole('button', { name: 'Görev ekle' }))
  return user
}

it('düzenleme açıkken tamamlanan görev, kaydedince tamamlanmış kalır', async () => {
  render(<TodoPage />)
  const user = await addTask('Rapor')
  await user.click(screen.getByRole('button', { name: 'Rapor görevini düzenle' }))
  await user.click(screen.getByRole('button', { name: 'Görevi tamamlandı olarak işaretle' }))
  await user.type(screen.getByLabelText('Görev başlığı'), ' v2')
  await user.click(screen.getByRole('button', { name: 'Değişiklikleri kaydet' }))

  const card = screen.getByRole('article')
  expect(within(card).getByText('Rapor v2')).toBeInTheDocument()
  expect(within(card).getByRole('button', { name: 'Görevi aktif olarak işaretle' })).toBeInTheDocument()
})

it('düzenlenen görev temizlenince form kapanır', async () => {
  render(<TodoPage />)
  const user = await addTask('Rapor')
  await user.click(screen.getByRole('button', { name: 'Rapor görevini düzenle' }))
  await user.click(screen.getByRole('button', { name: 'Görevi tamamlandı olarak işaretle' }))
  await user.click(screen.getByRole('button', { name: 'Tamamlananları temizle' }))
  expect(screen.getByRole('button', { name: 'Görev ekle' })).toBeInTheDocument()
})

it('silinen görev geri alınabilir', async () => {
  render(<TodoPage />)
  const user = await addTask('Rapor')
  await user.click(screen.getByRole('button', { name: 'Rapor görevini sil' }))
  expect(screen.queryByRole('article')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Geri al' }))
  expect(screen.getByRole('article')).toHaveTextContent('Rapor')
})

it('yalnızca boşluktan oluşan başlıkta hata gösterir', async () => {
  render(<TodoPage />)
  await addTask('   ')
  expect(screen.getByRole('alert')).toHaveTextContent('Başlık boş olamaz.')
})

it('Notification yapıcısı hata fırlatınca çökmez', async () => {
  vi.stubGlobal('Notification', class {
    static permission = 'granted'
    constructor() { throw new TypeError('Illegal constructor') }
  })
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  localStorage.setItem('todo-project-tasks', JSON.stringify([{ id: '1', title: 'Bugünkü iş', dueDate: today }]))
  render(<TodoPage />)
  expect(screen.getByRole('article')).toHaveTextContent('Bugünkü iş')
})
