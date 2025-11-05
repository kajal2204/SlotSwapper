import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { createClient } from '../api/client.js'

export default function Dashboard() {
  const { token } = useAuth()
  const client = useMemo(() => createClient(() => token), [token])
  const [events, setEvents] = useState([])
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  async function load() {
    const res = await client.get('/events')
    setEvents(res.data)
  }

  useEffect(() => { load() }, [])

  async function createEvent(e) {
    e.preventDefault()
    await client.post('/events', { title, startTime: start, endTime: end })
    setTitle(''); setStart(''); setEnd('')
    await load()
  }

  async function markSwappable(id) {
    await client.patch(`/events/${id}`, { status: 'SWAPPABLE' })
    await load()
  }

  return (
    <div>
      <h2>My Events</h2>
      <form onSubmit={createEvent} style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <label>Start <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>End <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <button type="submit">Add Event</button>
      </form>
      <ul style={{ marginTop: 12, display: 'grid', gap: 8, listStyle: 'none', padding: 0 }}>
        {events.map(ev => (
          <li key={ev._id} style={{ border: '1px solid #ddd', padding: 8, borderRadius: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{ev.title}</strong>
                <div style={{ fontSize: 12, color: '#555' }}>{new Date(ev.startTime).toLocaleString()} → {new Date(ev.endTime).toLocaleString()}</div>
                <div><em>Status: {ev.status}</em></div>
              </div>
              {ev.status !== 'SWAPPABLE' && (
                <button onClick={() => markSwappable(ev._id)}>Mark Swappable</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}


