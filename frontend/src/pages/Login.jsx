import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()
  const [isSignUp, setIsSignUp] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!formData.username || !formData.password) {
      setError('Please fill in all required fields')
      return
    }

    if (isSignUp) {
      // Sign Up Logic
      if (!formData.email) {
        setError('Email is required for sign up')
        return
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match')
        return
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters')
        return
      }

      // Check if user already exists
      const existingUsers = JSON.parse(localStorage.getItem('leadsense_users') || '[]')
      const userExists = existingUsers.find(u => u.username === formData.username)
      
      if (userExists) {
        setError('Username already exists. Please choose another.')
        return
      }

      // Create new user
      const newUser = {
        username: formData.username,
        email: formData.email,
        password: formData.password, // In real app, this would be hashed
        createdAt: new Date().toISOString()
      }

      existingUsers.push(newUser)
      localStorage.setItem('leadsense_users', JSON.stringify(existingUsers))
      
      // Log in the user
      localStorage.setItem('leadsense_current_user', JSON.stringify({
        username: newUser.username,
        email: newUser.email
      }))

      // Success message and redirect
      alert('Account created successfully! Welcome to LeadSense!')
      navigate('/home')

    } else {
      // Login Logic
      const existingUsers = JSON.parse(localStorage.getItem('leadsense_users') || '[]')
      const user = existingUsers.find(
        u => u.username === formData.username && u.password === formData.password
      )

      if (!user) {
        setError('Invalid username or password')
        return
      }

      // Log in the user
      localStorage.setItem('leadsense_current_user', JSON.stringify({
        username: user.username,
        email: user.email
      }))

      // Redirect to home
      navigate('/home')
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo and Title */}
        <div className="login-header">
          <div className="login-logo">
            <span className="logo-icon">🎯</span>
            <h1>LeadSense</h1>
          </div>
          <p className="login-subtitle">
            {isSignUp ? 'Create your account' : 'Welcome back!'}
          </p>
        </div>

        {/* Login/Signup Form */}
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="username">Username *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              required
            />
          </div>

          {isSignUp && (
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          {isSignUp && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block">
            {isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        {/* Toggle Login/Signup */}
        <div className="login-footer">
          <p>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setIsSignUp(!isSignUp)
                setError('')
                setFormData({
                  username: '',
                  email: '',
                  password: '',
                  confirmPassword: ''
                })
              }}
            >
              {isSignUp ? 'Login here' : 'Sign up here'}
            </button>
          </p>
        </div>

        {/* Demo Info */}
        <div className="demo-info">
          <p className="demo-text">
            💡 <strong>Demo Mode:</strong> Your data is stored locally in your browser
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
