import { supabase } from './supabase'

// Convierte la llave pública VAPID al formato que exige el navegador
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

export async function suscribirNotificaciones(studyLevel = 'normal') {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Tu navegador no soporta notificaciones push.')
  }

  const permiso = await Notification.requestPermission()
  if (permiso !== 'granted') {
    throw new Error('Permiso de notificaciones denegado.')
  }

  const registro = await navigator.serviceWorker.register('/sw.js')
  await navigator.serviceWorker.ready

  const suscripcion = await registro.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY)
  })

  const { endpoint, keys } = suscripcion.toJSON()

  // Guarda o actualiza la suscripción en Supabase
  const { error } = await supabase
    .from('push_subscriptions') 
    .upsert(
      {
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        study_level: studyLevel
      },
      { onConflict: 'endpoint' }
    )

  if (error) throw error
  return true
}