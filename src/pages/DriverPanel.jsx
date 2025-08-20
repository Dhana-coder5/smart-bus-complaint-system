import React, { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'

export default function DriverPanel() {
  const { alerts, acknowledgeAlert } = useApp()
  const [busFilter, setBusFilter] = useState('')

  const filtered = useMemo(() => {
    if (!busFilter) return alerts
    return alerts.filter(a => (a.busNumber || '').toLowerCase().includes(busFilter.toLowerCase()))
  }, [alerts, busFilter])

  return (
    <div className="container">
      <div className="card">
        <h2>Driver Alerts</h2>
        <div className="row">
          <div className="col">
            <label>Filter by Bus Number</label>
            <input placeholder="e.g., TN-01-1234" value={busFilter} onChange={(e)=>setBusFilter(e.target.value)} />
          </div>
        </div>
      </div>

      {filtered.length === 0 && <div className="card"><p className="helper">No active alerts.</p></div>}

      {filtered.map(a => (
        <div key={a.id} className="card" style={{ marginTop: 8 }}>
          <div><strong>Stop:</strong> {a.stop}</div>
          <div><strong>Bus:</strong> {a.busNumber || 'N/A'}</div>
          <div><strong>Location:</strong> {a.lat && a.lon ? `${a.lat}, ${a.lon}` : 'N/A'}</div>
          <div className="helper">Expires in {(Math.max(0, a.expiresAt - Date.now())/1000).toFixed(0)}s</div>
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button className="primary" onClick={() => acknowledgeAlert(a.id)}>Acknowledge & Stop</button>
          </div>
        </div>
      ))}
    </div>
  )
}
