import React, { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'

export default function UserPanel() {
  const { currentRoute, triggerStopAlert, addComplaint } = useApp()
  const [busNumber, setBusNumber] = useState(currentRoute.buses[0] || '')
  const [selectedStop, setSelectedStop] = useState(currentRoute.stops[0] || '')
  const [type, setType] = useState('DidNotStop')
  const [description, setDescription] = useState('')
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [gettingLocation, setGettingLocation] = useState(false)

  useEffect(() => {
    setBusNumber(currentRoute.buses[0] || '')
    setSelectedStop(currentRoute.stops[0] || '')
  }, [currentRoute])

  const getLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported in this browser.')
    setGettingLocation(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude.toFixed(6))
        setLon(pos.coords.longitude.toFixed(6))
        setGettingLocation(false)
      },
      err => {
        alert('Failed to get location: ' + err.message)
        setGettingLocation(false)
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  const handleStopPress = () => {
    if (!selectedStop) return alert('Select a stop')
    triggerStopAlert({ stop: selectedStop, busNumber, lat: lat ? Number(lat) : null, lon: lon ? Number(lon) : null, timeoutMs: 10000 })
    alert('Alert sent to driver. If not acknowledged in 10s, a complaint will be filed automatically.')
  }

  const handleManualComplaint = () => {
    if (!selectedStop || !type) return alert('Fill all required fields')
    addComplaint({ stop: selectedStop, busNumber, type, description, lat: lat ? Number(lat) : null, lon: lon ? Number(lon) : null })
    setDescription('')
    alert('Complaint submitted. Check Admin Panel.')
  }

  const typeOptions = useMemo(() => ([
    { value: 'DidNotStop', label: 'Bus did not stop' },
    { value: 'RashDriving', label: 'Rash driving' },
    { value: 'Misbehavior', label: 'Driver/Conductor misbehavior' },
    { value: 'Other', label: 'Other' },
  ]), [])

  return (
    <div className="container">
      <div className="row">
        <div className="col">
          <div className="card">
            <h2>Trigger Stop at Bus Stop</h2>
            <p className="helper">Selected Route: <strong>{currentRoute.name}</strong></p>
            <label>Bus Number</label>
            <select value={busNumber} onChange={(e) => setBusNumber(e.target.value)}>
              {currentRoute.buses.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <label style={{ marginTop: 8 }}>Select Stop</label>
            <select value={selectedStop} onChange={(e) => setSelectedStop(e.target.value)}>
              {currentRoute.stops.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <div className="row" style={{ marginTop: 8 }}>
              <div className="col">
                <label>Latitude</label>
                <input value={lat} onChange={(e)=>setLat(e.target.value)} placeholder="e.g., 13.0827" />
              </div>
              <div className="col">
                <label>Longitude</label>
                <input value={lon} onChange={(e)=>setLon(e.target.value)} placeholder="e.g., 80.2707" />
              </div>
            </div>
            <button className="ghost" style={{ marginTop: 8 }} onClick={getLocation} disabled={gettingLocation}>
              {gettingLocation ? 'Detecting...' : 'Use Current Location'}
            </button>

            <div style={{ marginTop: 12 }}>
              <button className="primary" onClick={handleStopPress}>Press Stop Button</button>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="card">
            <h2>File Manual Complaint</h2>
            <label>Bus Number</label>
            <select value={busNumber} onChange={(e) => setBusNumber(e.target.value)}>
              {currentRoute.buses.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <label style={{ marginTop: 8 }}>Select Stop</label>
            <select value={selectedStop} onChange={(e) => setSelectedStop(e.target.value)}>
              {currentRoute.stops.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label style={{ marginTop: 8 }}>Complaint Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {typeOptions.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <label style={{ marginTop: 8 }}>Description (optional)</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the issue..." />

            <div className="row" style={{ marginTop: 8 }}>
              <div className="col">
                <label>Latitude</label>
                <input value={lat} onChange={(e)=>setLat(e.target.value)} placeholder="e.g., 13.0827" />
              </div>
              <div className="col">
                <label>Longitude</label>
                <input value={lon} onChange={(e)=>setLon(e.target.value)} placeholder="e.g., 80.2707" />
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <button className="primary" onClick={handleManualComplaint}>Submit Complaint</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
