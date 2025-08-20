import React from 'react'
import { useApp } from '../context/AppContext'

export default function Navbar() {
  const { page, setPage, routes, selectedRouteId, setSelectedRouteId } = useApp()
  const Tab = ({ id, children }) => (
    <button className={page === id ? 'active' : ''} onClick={() => setPage(id)}>{children}</button>
  )
  return (
    <nav className="no-print">
      <span className="brand">🚌 SBCS</span>
      <Tab id="home">Home</Tab>
      <Tab id="user">User Panel</Tab>
      <Tab id="driver">Driver Panel</Tab>
      <Tab id="admin">Admin Panel</Tab>
      <div style={{ marginLeft: 'auto' }} />
      <label style={{ fontSize: 12, opacity: 0.8 }}>Route</label>
      <select value={selectedRouteId} onChange={(e)=>setSelectedRouteId(e.target.value)} style={{ marginLeft: 6, padding: 6, borderRadius: 6, border: '1px solid #4b5563', background: '#111827', color: '#fff' }}>
        {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
      </select>
    </nav>
  )
}
