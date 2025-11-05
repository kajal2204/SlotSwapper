import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { createClient } from '../api/client.js'

export default function Marketplace() {
  const { token } = useAuth()
  const client = useMemo(() => createClient(() => token), [token])
  const [myEvents, setMyEvents] = useState([])
  const [slots, setSlots] = useState([])
  const [selectedMy, setSelectedMy] = useState('')

  async function load() {
    const [mine, others] = await Promise.all([
      client.get('/events'),
      client.get('/events/swappable-slots')
    ])
    setMyEvents(mine.data.filter(e => e.status === 'SWAPPABLE'))
    setSlots(others.data)
  }
  useEffect(() => { load() }, [])

  async function requestSwap(theirSlotId) {
    if (!selectedMy) return alert('Select one of your swappable slots first')
    await client.post('/swap-request', { mySlotId: selectedMy, theirSlotId })
    await load()
    alert('Swap requested!')
  }

  return (
    <div>
      <h2>Marketplace</h2>
      <div style={{ marginBottom: 8 }}>
        <label>Use my swappable slot: </label>
        <select value={selectedMy} onChange={(e) => setSelectedMy(e.target.value)}>
          <option value="">-- choose --</option>
          {myEvents.map(e => (
            <option key={e._id} value={e._id}>{e.title} ({new Date(e.startTime).toLocaleString()})</option>
          ))}
        </select>
      </div>
      <ul style={{ display: 'grid', gap: 8, listStyle: 'none', padding: 0 }}>
        {slots.map(s => (
          <li key={s._id} style={{ border: '1px solid #ddd', padding: 8, borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{s.title}</strong>
              <div style={{ fontSize: 12, color: '#555' }}>{new Date(s.startTime).toLocaleString()} → {new Date(s.endTime).toLocaleString()}</div>
            </div>
            <button onClick={() => requestSwap(s._id)}>Request Swap</button>
          </li>
        ))}
      </ul>
    </div>
  )
}


