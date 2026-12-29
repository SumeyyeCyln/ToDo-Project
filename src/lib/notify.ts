// Android Chrome `new Notification()` çağrısında hata fırlatır; sonuç bu yüzden bildirilir.
export function showNotification(title: string, body: string): boolean {
  try {
    const notification = new Notification(title, { body })
    notification.onclick = () => window.focus()
    return true
  } catch {
    return false
  }
}
