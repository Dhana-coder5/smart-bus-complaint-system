import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'

const AppContext = createContext(null)

const DEFAULT_ROUTES = [
  {
    id: 'R1',
    name: 'City Loop',
    buses: ['TN-01-1234', 'TN-01-5678', 'TN-01-9012'],
    stops: ['Main Street', 'City Center', 'Railway Station', 'Market Road', 'Melur Gate', 'Tech Park', 'University', 'Airport Road']
  },
  {
    id: 'R2',
    name: 'East Express',
    buses: ['TN-02-1111', 'TN-02-2222'],
    stops: ['East End', 'Lake View', 'Old Bridge', 'Market Road', 'Central Plaza', 'Museum', 'Harbor']
  },
  {
    id: 'R3',
    name: 'Suburban Connector',
    buses: ['TN-03-3333', 'TN-03-4444', 'TN-03-5555', 'TN-03-6666'],
    stops: ['Greenfield', 'Maple Street', 'Hilltop', 'Valley View', 'City Center', 'Industrial Estate']
  }
]

export function AppProvider({ children }) {
  const [page, setPage] = useState('home')
  const [routes, setRoutes] = useState(DEFAULT_ROUTES)
  const [selectedRouteId, setSelectedRouteId] = useState(DEFAULT_ROUTES[0].id)

  const currentRoute = useMemo(() => routes.find(r => r.id === selectedRouteId) || routes[0], [routes, selectedRouteId])

  const [complaints, setComplaints] = useState(() => {
    try {
      const raw = localStorage.getItem('sbcs-complaints-v2')
      return raw ? JSON.parse(raw) : []
    } catch { return [] }
  })

  const [alerts, setAlerts] = useState([]) // {id, stop, busNumber, expiresAt, acknowledged, lat, lon}
  const timersRef = useRef(new Map())

  useEffect(() => {
    localStorage.setItem('sbcs-complaints-v2', JSON.stringify(complaints))
  }, [complaints])

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t))
      timersRef.current.clear()
    }
  }, [])

  const addComplaint = (payload) => {
    const id = crypto.randomUUID()
    const entry = {
      id,
      routeId: payload.routeId || currentRoute?.id,
      routeName: routes.find(r => r.id === (payload.routeId || currentRoute?.id))?.name || 'Unknown',
      stop: payload.stop,
      busNumber: payload.busNumber,
      type: payload.type || 'DidNotStop',
      description: payload.description || '',
      status: payload.status || 'Pending',
      priority: payload.priority || 'Normal', // Low, Normal, High, Critical
      assignedTo: payload.assignedTo || 'Depot', // Depot or Police
      lat: payload.lat ?? null,
      lon: payload.lon ?? null,
      createdAt: new Date().toISOString()
    }
    setComplaints(prev => [entry, ...prev])
    return id
  }

  const updateComplaint = (id, patch) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))
  }

  const resolveComplaint = (id) => updateComplaint(id, { status: 'Resolved' })
  const cancelComplaint = (id) => updateComplaint(id, { status: 'Cancelled' })

  // Trigger a stop alert; if not acknowledged within timeout, create complaint automatically
  const triggerStopAlert = ({ stop, busNumber, lat, lon, timeoutMs = 10000 }) => {
    const id = crypto.randomUUID()
    const alert = { id, stop, busNumber, lat: lat ?? null, lon: lon ?? null, expiresAt: Date.now() + timeoutMs, acknowledged: false }
    setAlerts(prev => [alert, ...prev])

    const timer = setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== id))
      addComplaint({
        stop,
        busNumber,
        type: 'DidNotStop',
        description: `Bus ${busNumber || 'N/A'} did not stop at ${stop}.`,
        status: 'Pending',
        lat, lon
      })
      timersRef.current.delete(id)
    }, timeoutMs)

    timersRef.current.set(id, timer)
    return id
  }

  const acknowledgeAlert = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
    const t = timersRef.current.get(id)
    if (t) {
      clearTimeout(t)
      timersRef.current.delete(id)
    }
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  const value = useMemo(() => ({
    page, setPage,
    routes, setRoutes, selectedRouteId, setSelectedRouteId, currentRoute,
    complaints, addComplaint, updateComplaint, resolveComplaint, cancelComplaint,
    alerts, triggerStopAlert, acknowledgeAlert
  }), [page, routes, selectedRouteId, currentRoute, complaints, alerts])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
