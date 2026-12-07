import {useState} from 'react'
import {supabase} from './lib/supabase'
import { suscribirNotificaciones } from './lib/push'

function NotificationButton() {
  const [mensaje, setMensaje] = useState('')

  const activar = async () => {
    try {
      setMensaje('Activando...')
      await suscribirNotificaciones('intenso')
      setMensaje('¡Notificaciones activadas y guardadas!')
    } catch (err) {
      setMensaje(`Error: ${err.message}`)
    }
  }

  return (
    <div>
      <button
        onClick={activar}
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 cursor-pointer"
      >
        Activar recordatorios
      </button>
      {mensaje && <p className="mt-2 text-sm">{mensaje}</p>}
    </div>
  )
}

function App(){
  const [status, setStatus] = useState('')
  const [texto, setTexto] = useState('')
  
  const guardarNota = async (e) =>{
    e.preventDefault()
    if(!texto.trim()) return 

    setStatus('Guardando...')

    const{error} = await supabase
      .from('notes')
      .insert([{title: texto}]) 

    if(error){
      setStatus(`Error: ${error.message}`)
    }else{
      setStatus(`Guardado: "${texto}"`)
      setTexto('')
    }
  }

  return (
    <div className='p-8 max-w-md'>
      <form onSubmit={guardarNota} className='felx gap-2'>
        <input
          type='text'
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder='Escribe algo chiquito...'
          className='border border-gray-400 rounded px-3 py-2 flex-1'
        />
        <button 
          className='bg-blue-600 text-white px-4 py-2 round hover:bg-blue-700 cursor-pointer'
        >
         Guardar
        </button>
      </form>
      {status && <p className='mt-4'>{status}</p>}

      <NotificationButton/>
    </div>
  )

}

export default App