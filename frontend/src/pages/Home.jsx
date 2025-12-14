import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getLeads } from '../api/leads'

function Home() {
  const [stats, setStats] = useState({
    total: 0,
    hot: 0,
    warm: 0,
    cold: 0,
    new: 0,
    contacted: 0,
    converted: 0,
    totalBudget: 0
  })
  const [loading, setLoading] = useState(true)
  const [recentLeads, setRecentLeads] = useState([])
  const [currentUser, setCurrentUser] = useState(null)

  // Format large numbers with abbreviations (K, M, B)
  const formatBudget = (num) => {
    if (num >= 1000000000) {
      return `$${(num / 1000000000).toFixed(1)}B`
    }
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`
    }
    if (num >= 1000) {
      return `$${(num / 1000).toFixed(1)}K`
    }
    return `$${num.toLocaleString()}`
  }

  useEffect(() => {
    // Get current user
    const user = JSON.parse(localStorage.getItem('leadsense_current_user'))
    setCurrentUser(user)
    
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const leads = await getLeads({ limit: 100 })
      
      // Calculate stats
      const stats = {
        total: leads.length,
        hot: leads.filter(l => l.category === 'Hot').length,
        warm: leads.filter(l => l.category === 'Warm').length,
        cold: leads.filter(l => l.category === 'Cold').length,
        new: leads.filter(l => l.status === 'New').length,
        contacted: leads.filter(l => l.status === 'Contacted').length,
        converted: leads.filter(l => l.status === 'Converted').length,
        totalBudget: leads.reduce((sum, l) => sum + l.budget, 0)
      }
      
      setStats(stats)
      setRecentLeads(leads.slice(0, 5))
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <div className="hero">
        <h1>Welcome to LeadSense{currentUser && `, ${currentUser.username}`}!</h1>
        <p>Your intelligent lead management system for small businesses</p>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/add-lead" className="action-card action-primary">
          <div className="action-icon">➕</div>
          <h3>Add New Lead</h3>
          <p>Create a new lead manually</p>
        </Link>
        <Link to="/upload-csv" className="action-card action-success">
          <div className="action-icon">📤</div>
          <h3>Upload CSV</h3>
          <p>Import multiple leads at once</p>
        </Link>
        <Link to="/bulk-email" className="action-card action-warning">
          <div className="action-icon"></div>
          <h3>Send Bulk Email</h3>
          <p>Email all your leads at once</p>
        </Link>
        <Link to="/dashboard" className="action-card action-info">
          <div className="action-icon">📊</div>
          <h3>View Dashboard</h3>
          <p>Analyze your leads</p>
        </Link>
      </div>

      {/* Stats Overview */}
      <div className="stats-section">
        <h2>Overview</h2>
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon">👥</div>
            <div className="stat-details">
              <h3>{stats.total}</h3>
              <p>Total Leads</p>
            </div>
          </div>

          <div className="stat-card stat-hot">
            <div className="stat-icon">🔥</div>
            <div className="stat-details">
              <h3>{stats.hot}</h3>
              <p>Hot Leads</p>
            </div>
          </div>

          <div className="stat-card stat-warm">
            <div className="stat-icon">☀️</div>
            <div className="stat-details">
              <h3>{stats.warm}</h3>
              <p>Warm Leads</p>
            </div>
          </div>

          <div className="stat-card stat-cold">
            <div className="stat-icon">❄️</div>
            <div className="stat-details">
              <h3>{stats.cold}</h3>
              <p>Cold Leads</p>
            </div>
          </div>

          <div className="stat-card stat-new">
            <div className="stat-icon">✨</div>
            <div className="stat-details">
              <h3>{stats.new}</h3>
              <p>New</p>
            </div>
          </div>

          <div className="stat-card stat-contacted">
            <div className="stat-icon">📞</div>
            <div className="stat-details">
              <h3>{stats.contacted}</h3>
              <p>Contacted</p>
            </div>
          </div>

          <div className="stat-card stat-converted">
            <div className="stat-icon">✅</div>
            <div className="stat-details">
              <h3>{stats.converted}</h3>
              <p>Converted</p>
            </div>
          </div>

          <div className="stat-card stat-budget">
            <div className="stat-icon">💰</div>
            <div className="stat-details">
              <h3 title={`$${stats.totalBudget.toLocaleString()}`}>{formatBudget(stats.totalBudget)}</h3>
              <p>Total Budget</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Leads */}
      {recentLeads.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h2>Recent Leads</h2>
            <Link to="/dashboard" className="btn btn-primary">View All</Link>
          </div>
          <div className="recent-leads">
            {recentLeads.map((lead) => (
              <Link to={`/lead/${lead.id}`} key={lead.id} className="recent-lead-card">
                <div className="lead-card-header">
                  <h4>{lead.name}</h4>
                  <span className={`badge badge-${lead.category.toLowerCase()}`}>
                    {lead.category}
                  </span>
                </div>
                <p className="lead-email">{lead.email}</p>
                <div className="lead-card-footer">
                  <span className="lead-company">{lead.company || 'No company'}</span>
                  <span className="lead-budget">${lead.budget.toLocaleString()}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {stats.total === 0 && (
        <div className="empty-state">
          <div className="empty-icon"></div>
          <h3>No leads yet</h3>
          <p>Get started by adding your first lead or uploading a CSV file</p>
          <div className="empty-actions">
            <Link to="/add-lead" className="btn btn-primary">Add First Lead</Link>
            <Link to="/upload-csv" className="btn btn-success">Upload CSV</Link>
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="features-section">
        <h2>Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Smart Scoring</h3>
            <p>Automatically scores leads based on budget, interest level, and source</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Analytics</h3>
            <p>Track and analyze your leads with detailed statistics</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔄</div>
            <h3>CSV Import</h3>
            <p>Bulk import leads from CSV files for easy migration</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📧</div>
            <h3>Email Integration</h3>
            <p>Send emails directly to leads from the platform</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
