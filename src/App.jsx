import React from 'react'
import Navbar from './components/Navbar'
import { AppProvider, useApp } from './context/AppContext'
import Home from './pages/Home'
import UserPanel from './pages/UserPanel'
import DriverPanel from './pages/DriverPanel'
import AdminPanel from './pages/AdminPanel'

function Body() {
  const { page } = useApp()
  return (
    <>
      {page === 'home' && <Home />}
      {page === 'user' && <UserPanel />}
      {page === 'driver' && <DriverPanel />}
      {page === 'admin' && <AdminPanel />}
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Navbar />
      <Body />
    </AppProvider>
  )
}
