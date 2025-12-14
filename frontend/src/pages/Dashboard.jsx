import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getLeads, deleteLead, deleteAllLeads } from '../api/leads'

function Dashboard() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    category: '',
    status: '',
  })

  // Fetch leads when component mounts or filters change
  useEffect(() => {
    fetchLeads()
  }, [filters])

  const fetchLeads = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getLeads(filters)
      setLeads(data)
    } catch (err) {
      setError('Failed to load leads. Make sure the backend is running.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await deleteLead(id)
        fetchLeads() // Refresh the list
      } catch (err) {
        alert('Failed to delete lead')
        console.error(err)
      }
    }
  }

  const handleDeleteAll = async () => {
    if (leads.length === 0) {
      alert('No leads to delete')
      return
    }

    const confirmed = window.confirm(
      `⚠️ WARNING: This will permanently delete ALL ${leads.length} lead(s)!\n\nThis action cannot be undone. Are you absolutely sure?`
    )
    
    if (confirmed) {
      const doubleConfirm = window.confirm(
        '🚨 FINAL CONFIRMATION: Click OK to delete all leads permanently.'
      )
      
      if (doubleConfirm) {
        try {
          setLoading(true)
          const result = await deleteAllLeads()
          alert(`✅ ${result.message}`)
          fetchLeads() // Refresh the list
        } catch (err) {
          alert('Failed to delete all leads')
          console.error(err)
        } finally {
          setLoading(false)
        }
      }
    }
  }

  const getBadgeClass = (type, value) => {
    const lowerValue = value.toLowerCase()
    if (type === 'category') {
      return `badge badge-${lowerValue}`
    } else if (type === 'status') {
      return `badge badge-${lowerValue}`
    }
    return 'badge'
  }

  if (loading) {
    return <div className="loading">Loading leads...</div>
  }

  return (
    <div>
      <h2>Lead Dashboard</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="filters">
        <div>
          <label htmlFor="category-filter">Filter by Category: </label>
          <select
            id="category-filter"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            <option value="Hot">Hot</option>
            <option value="Warm">Warm</option>
            <option value="Cold">Cold</option>
          </select>
        </div>

        <div>
          <label htmlFor="status-filter">Filter by Status: </label>
          <select
            id="status-filter"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Converted">Converted</option>
            <option value="Lost">Lost</option>
          </select>
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
          <Link to="/add-lead" className="btn btn-primary">
            + Add New Lead
          </Link>
          {leads.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="btn btn-danger"
              disabled={loading}
              title="Delete all leads permanently"
            >
              🗑️ Delete All ({leads.length})
            </button>
          )}
        </div>
      </div>

      {/* Stats Summary */}
      {leads.length > 0 && (
        <div className="stats-summary">
          <div className="summary-card">
            <span className="summary-label">Total Leads:</span>
            <span className="summary-value">{leads.length}</span>
          </div>
        </div>
      )}

      {/* Leads Table */}
      {leads.length === 0 ? (
        <div className="card">
          <p>No leads found. <Link to="/add-lead">Add your first lead</Link> or <Link to="/upload-csv">upload a CSV file</Link>.</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Source</th>
                <th>Budget</th>
                <th>Score</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.company || '-'}</td>
                  <td>{lead.source}</td>
                  <td>${lead.budget.toLocaleString()}</td>
                  <td>{lead.score}</td>
                  <td>
                    <span className={getBadgeClass('category', lead.category)}>
                      {lead.category}
                    </span>
                  </td>
                  <td>
                    <span className={getBadgeClass('status', lead.status)}>
                      {lead.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <Link to={`/lead/${lead.id}`} className="btn btn-primary" style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}>
                        View
                      </Link>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(lead.id)}
                        style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Dashboard



