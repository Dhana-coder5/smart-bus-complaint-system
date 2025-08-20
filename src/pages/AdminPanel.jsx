import React, { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import PrintButton from '../components/PrintButton'

function downloadCSV(filename, rows) {
  const process = (v) => {
    if (v === null || v === undefined) return ''
    const s = String(v).replace(/"/g, '""')
    if (/[",\n]/.test(s)) return `"${s}"`
    return s
  }
  const headers = Object.keys(rows[0] || { id: '', createdAt: '', routeName: '', stop: '', busNumber: '', type: '', description: '', status: '', priority: '', assignedTo: '', lat: '', lon: '' })
  const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => process(r[h])).join(','))).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const statusBadge = (s) => {
  const cls = s === 'Resolved' ? 'badge resolved' : s === 'Cancelled' ? 'badge cancelled' : 'badge pending'
  return <span className={cls}>{s}</span>
}

export default function AdminPanel() {
  const { complaints, resolveComplaint, updateComplaint } = useApp()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [priority, setPriority] = useState('')

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return complaints.filter(c => {
      const matchesQ = [c.stop, c.busNumber, c.type, c.description, c.routeName].filter(Boolean).join(' ').toLowerCase().includes(q)
      const matchesStatus = status ? c.status === status : true
      const matchesAssigned = assignedTo ? c.assignedTo === assignedTo : true
      const matchesPriority = priority ? c.priority === priority : true
      return matchesQ && matchesStatus && matchesAssigned && matchesPriority
    })
  }, [complaints, query, status, assignedTo, priority])

  const exportCSV = () => {
    if (filtered.length === 0) return alert('No rows to export.')
    downloadCSV('complaints.csv', filtered)
  }

  const routeRow = (c) => (
    <tr key={c.id}>
      <td>{new Date(c.createdAt).toLocaleString()}</td>
      <td>{c.routeName}</td>
      <td>{c.stop}</td>
      <td>{c.busNumber || 'N/A'}</td>
      <td>{c.type}</td>
      <td>{c.description || '-'}</td>
      <td>{statusBadge(c.status)}</td>
      <td>{c.priority}</td>
      <td>{c.assignedTo}</td>
      <td>{(c.lat ?? '') && (c.lon ?? '') ? `${c.lat}, ${c.lon}` : '-'}</td>
      <td className="no-print" style={{ display: 'flex', gap: 6 }}>
        {c.status !== 'Resolved' && (
          <button className="primary" onClick={() => resolveComplaint(c.id)}>Resolve</button>
        )}
        <button className="ghost" onClick={() => updateComplaint(c.id, { assignedTo: c.assignedTo === 'Depot' ? 'Police' : 'Depot' })}>
          Route to {c.assignedTo === 'Depot' ? 'Police' : 'Depot'}
        </button>
        <button className="ghost" onClick={() => updateComplaint(c.id, { priority: nextPriority(c.priority) })}>
          Priority → {nextPriority(c.priority)}
        </button>
      </td>
    </tr>
  )

  const nextPriority = (p) => {
    const order = ['Low', 'Normal', 'High', 'Critical']
    const idx = order.indexOf(p)
    return order[(idx + 1) % order.length]
  }

  return (
    <div className="container">
      <div className="card no-print" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <input placeholder="Search..." value={query} onChange={(e)=>setQuery(e.target.value)} />
        <select value={status} onChange={(e)=>setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Resolved">Resolved</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select value={assignedTo} onChange={(e)=>setAssignedTo(e.target.value)}>
          <option value="">All Destinations</option>
          <option value="Depot">Depot</option>
          <option value="Police">Police</option>
        </select>
        <select value={priority} onChange={(e)=>setPriority(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Normal">Normal</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
        <button className="ghost" onClick={exportCSV}>Export CSV</button>
        <PrintButton label="Print Table" />
      </div>

      <div className="print-area">
        <table className="table">
          <thead>
            <tr>
              <th>Created</th>
              <th>Route</th>
              <th>Stop</th>
              <th>Bus #</th>
              <th>Type</th>
              <th>Description</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Assigned</th>
              <th>GPS</th>
              <th className="no-print">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan="11" className="helper">No complaints.</td></tr>
            )}
            {filtered.map(routeRow)}
          </tbody>
        </table>
      </div>
    </div>
  )
}
