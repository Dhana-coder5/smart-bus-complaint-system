import React from 'react'

export default function PrintButton({ label = 'Print' }) {
  const handlePrint = () => window.print()
  return <button className="ghost no-print" onClick={handlePrint}>{label}</button>
}
