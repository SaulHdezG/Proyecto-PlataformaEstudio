import 'dotenv/config'
import express from 'express'
import * as webpush from 'web-push'
import { createClient } from '@supabase/supabase-js'

const app = express()
app.use(express.json())

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY)

webpush.setVapidDetails(
  'mailto:sao2200p8@gmail.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
)

app.get('/', (req, res) => {
  res.status(200).send('OK');
});


app.post('/api/send-reminders', async (req, res) => {
  // Candado de seguridad para que solo tú o cron-job.org puedan llamarlo
  if (req.headers['x-cron-secret'] !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'No autorizado' })
  }

  const { data: subs, error } = await supabase
    .from('push_subscriptions')
    .select('*')

  if (error) return res.status(500).json({ error: error.message })

  const payload = JSON.stringify({
    title: 'Hora de estudiar',
    body: 'Toca avanzar en tu proyecto y repasar código.'
  })

  let enviados = 0
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth }
        },
        payload
      )
      enviados++
    } catch (err) {
      console.error('Error enviando a:', sub.endpoint, err.statusCode)
    }
  }

  res.json({ ok: true, enviados })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`Servidor push corriendo en puerto ${PORT}`))