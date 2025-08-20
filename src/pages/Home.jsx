import React from 'react'
import { useApp } from '../context/AppContext'

export default function Home() {
  const { currentRoute } = useApp()
  return (
    <div className="container">
      <div className="card">
        <h1>Smart Bus Complaint System</h1>
        <p className="helper">Selected Route: <strong>{currentRoute.name}</strong></p>
        <p>Stops on this route:</p>
        <ul>
          {currentRoute.stops.map(s => <li key={s}>{s}</li>)}
        </ul>
        <p>Buses on this route:</p>
        <ul>
          {currentRoute.buses.map(b => <li key={b}>{b}</li>)}
        </ul>
      </div>
    </div>
  )
}
