import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from '../Pages/LoginPage'
import NotFound from '../Pages/NotFound'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes