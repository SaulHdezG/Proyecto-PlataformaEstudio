self.addEventListener('push', (event) => {
  let data = {}
  if (event.data) {
    try {
      data = event.data.json()
    } catch {
      data = { body: event.data.text() }
    }
  }

  const title = data.title || 'Hora de estudiar'
  const options = {
    body: data.body || 'Tienes una sesión pendiente en tu plataforma.',
    icon: data.icon || '/icon.jpg',
    image: data.image || '/icon.jpg',
    data: {
      url: data.url || '/' // Abre la raíz de tu app (localhost o Render)
    }
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close() // Cierra la notificación al hacer clic

  const targetUrl = new URL(event.notification.data?.url || '/', self.location.origin).href

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Si ya tienes tu app abierta en una pestaña, la enfoca
      for (const client of windowClients) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus()
        }
      }
      // Si estaba cerrada, abre una pestaña nueva
      if (clients.openWindow) {
        return clients.openWindow(targetUrl)
      }
    })
  )
})