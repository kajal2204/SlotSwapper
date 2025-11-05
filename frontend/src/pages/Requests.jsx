import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { createClient } from '../api/client.js'

export default function Requests() {
  const { token } = useAuth()
  const client = useMemo(() => createClient(() => token), [token])
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])

  async function load() {
    const res = await client.get('/requests')
    setIncoming(res.data.incoming)
    setOutgoing(res.data.outgoing)
  }
  useEffect(() => { load() }, [])

  async function respond(id, action) {
    await client.post(`/swap-response/${id}`, { action })
    await load()
  }

  return (
    <div>
      <h2>Requests</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <section>
          <h3>Incoming</h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 8 }}>
            {incoming.map(r => (
              <li key={r._id} style={{ border: '1px solid #ddd', padding: 8, borderRadius: 6 }}>
                <div>From: {r.requesterId}</div>
                <div>Swap {r.requesterEventId} ⇄ {r.responderEventId}</div>
                <div style={{ marginTop: 6, display: 'flex', gap: 8 }}>
                  <button onClick={() => respond(r._id, 'ACCEPT')}>Accept</button>
                  <button onClick={() => respond(r._id, 'REJECT')}>Reject</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Outgoing</h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 8 }}>
            {outgoing.map(r => (
              <li key={r._id} style={{ border: '1px solid #ddd', padding: 8, borderRadius: 6 }}>
                <div>To: {r.responderId}</div>
                <div>Swap {r.requesterEventId} ⇄ {r.responderEventId}</div>
                <div>Status: {r.status}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}


