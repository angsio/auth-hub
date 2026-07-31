import { Routes, Route, Navigate } from 'react-router-dom'

import { AuthForm } from './AuthForm'

// Two pages, and anything else lands on the login form. The ?next parameter
// rides along on every link so a redirect survives switching between them.
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthForm mode="login" />} />
      <Route path="/signup" element={<AuthForm mode="signup" />} />
      <Route path="*" element={<Navigate to={{ pathname: '/login', search: window.location.search }} replace />} />
    </Routes>
  )
}
