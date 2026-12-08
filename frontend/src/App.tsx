import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MemoryCareProvider } from './context/MemoryCareContext'
import { useMemoryCare } from './context/useMemoryCare'
import { CaregiverDashboard } from './pages/CaregiverDashboard'
import { DoctorDashboard } from './pages/DoctorDashboard'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { PatientDashboard } from './pages/PatientDashboard'
import type { Role } from './types/memoryCare'

function ProtectedRoute({
  expectedRole,
  children,
}: {
  expectedRole: Role
  children: ReactNode
}) {
  const { session } = useMemoryCare()
  if (!session) {
    return <Navigate to={`/login?role=${expectedRole}`} replace />
  }
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/patient"
        element={
          <ProtectedRoute expectedRole="Patient">
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/caregiver"
        element={
          <ProtectedRoute expectedRole="Caregiver">
            <CaregiverDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor"
        element={
          <ProtectedRoute expectedRole="Doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <MemoryCareProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </MemoryCareProvider>
  )
}

export default App
