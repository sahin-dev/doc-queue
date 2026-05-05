import { useState } from 'react'
import { useChambers } from './hooks/useChambers'
import Navbar from './components/Navbar'
import HomeView from './views/HomeView'
import DoctorView from './views/DoctorView'
import PatientView from './views/PatientView'

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView]               = useState('home')
  const { chambers, setChambers, loaded } = useChambers()

  if (!loaded) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#020817',
          color: '#64748b',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        Loading…
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse at 20% 0%, #0f2040 0%, #020817 50%, #020817 100%)',
        color: '#e2e8f0',
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      }}
    >
      <Navbar />

      {view === 'home'    && <HomeView onNav={setView} />}
      {view === 'doctor'  && (
        <DoctorView chambers={chambers} setChambers={setChambers} onNav={setView} />
      )}
      {view === 'patient' && (
        <PatientView chambers={chambers} onNav={setView} />
      )}
    </div>
  )
}
