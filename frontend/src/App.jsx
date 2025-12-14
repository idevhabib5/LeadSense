import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import AddLead from './pages/AddLead'
import UploadCSV from './pages/UploadCSV'
import BulkEmail from './pages/BulkEmail'
import LeadDetail from './pages/LeadDetail'

function Navigation() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('leadsense_current_user'))
    setCurrentUser(user)
  }, [location])

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('leadsense_current_user')
      navigate('/')
    }
  }

  // Don't show navigation on login page
  if (location.pathname === '/') {
    return null
  }

  return (
    <nav className="nav">
      <div className="nav-content">
        <Link to="/home" className="nav-logo">
          <span className="logo-icon">🎯</span>
          <h1>LeadSense</h1>
        </Link>
        <div className="nav-links">
          <Link to="/home" className={location.pathname === '/home' ? 'active' : ''}>
            Home
          </Link>
          <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>
            Dashboard
          </Link>
          <Link to="/add-lead" className={location.pathname === '/add-lead' ? 'active' : ''}>
            Add Lead
          </Link>
          <Link to="/upload-csv" className={location.pathname === '/upload-csv' ? 'active' : ''}>
            Upload CSV
          </Link>
          <Link to="/bulk-email" className={location.pathname === '/bulk-email' ? 'active' : ''}>
            📧 Bulk Email
          </Link>
          {currentUser && (
            <button onClick={handleLogout} className="logout-btn">
              👤 {currentUser.username} | Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

// Protected Route Component
function ProtectedRoute({ children }) {
  const currentUser = localStorage.getItem('leadsense_current_user')
  
  if (!currentUser) {
    return <Navigate to="/" replace />
  }
  
  return children
}

function App() {
  return (
    <Router>
      <Navigation />
      <div className="container">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/home" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/add-lead" element={
            <ProtectedRoute>
              <AddLead />
            </ProtectedRoute>
          } />
          <Route path="/upload-csv" element={
            <ProtectedRoute>
              <UploadCSV />
            </ProtectedRoute>
          } />
          <Route path="/bulk-email" element={
            <ProtectedRoute>
              <BulkEmail />
            </ProtectedRoute>
          } />
          <Route path="/lead/:id" element={
            <ProtectedRoute>
              <LeadDetail />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App



