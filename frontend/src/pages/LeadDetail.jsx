import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getLead, updateLead, sendEmail } from '../api/leads'

function LeadDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lead, setLead] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [emailForm, setEmailForm] = useState({ subject: '', message: '' })
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailResult, setEmailResult] = useState(null)

  useEffect(() => {
    fetchLead()
  }, [id])

  const fetchLead = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getLead(id)
      setLead(data)
    } catch (err) {
      setError('Failed to load lead. Make sure the backend is running.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true)
      const updated = await updateLead(id, { status: newStatus })
      setLead(updated)
    } catch (err) {
      alert('Failed to update status')
      console.error(err)
    } finally {
      setUpdating(false)
    }
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    if (!emailForm.subject || !emailForm.message) {
      setEmailResult({ success: false, message: 'Please fill in both subject and message' })
      return
    }

    try {
      setSendingEmail(true)
      setEmailResult(null)
      const result = await sendEmail(id, emailForm.subject, emailForm.message)
      setEmailResult(result)
      
      if (result.success) {
        setEmailForm({ subject: '', message: '' })
        fetchLead() // Refresh to update last_contacted
      }
    } catch (err) {
      setEmailResult({
        success: false,
        message: err.response?.data?.detail || 'Failed to send email'
      })
      console.error(err)
    } finally {
      setSendingEmail(false)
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
    return <div className="loading">Loading lead details...</div>
  }

  if (error || !lead) {
    return (
      <div>
        <div className="alert alert-error">{error || 'Lead not found'}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>Lead Details</h2>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          Back to Dashboard
        </button>
      </div>

      <div className="lead-detail">
        {/* Lead Information */}
        <div className="lead-detail-section">
          <h3>Lead Information</h3>
          <div className="detail-row">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{lead.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Email:</span>
            <span className="detail-value">{lead.email}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Phone:</span>
            <span className="detail-value">{lead.phone || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Company:</span>
            <span className="detail-value">{lead.company || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Source:</span>
            <span className="detail-value">{lead.source}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Budget:</span>
            <span className="detail-value">${lead.budget.toLocaleString()}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Interest Level:</span>
            <span className="detail-value">{lead.interest_level}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Created At:</span>
            <span className="detail-value">
              {new Date(lead.created_at).toLocaleString()}
            </span>
          </div>
          {lead.last_contacted && (
            <div className="detail-row">
              <span className="detail-label">Last Contacted:</span>
              <span className="detail-value">
                {new Date(lead.last_contacted).toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {/* Score and Status */}
        <div className="lead-detail-section">
          <h3>Score & Status</h3>
          <div className="score-display">
            <div className="score-value">{lead.score}</div>
            <div>
              <span className={getBadgeClass('category', lead.category)}>
                {lead.category}
              </span>
            </div>
          </div>
          
          <div style={{ marginTop: '1.5rem' }}>
            <label htmlFor="status-select" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Update Status:
            </label>
            <select
              id="status-select"
              value={lead.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={updating}
              style={{ width: '100%', padding: '0.5rem' }}
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost</option>
            </select>
            {updating && <p style={{ marginTop: '0.5rem', color: '#7f8c8d' }}>Updating...</p>}
          </div>
        </div>
      </div>

      {/* Send Email Section */}
      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Send Email</h3>
        
        {emailResult && (
          <div className={`alert ${emailResult.success ? 'alert-success' : 'alert-error'}`}>
            {emailResult.message}
          </div>
        )}

        <form onSubmit={handleEmailSubmit}>
          <div className="form-group">
            <label htmlFor="email-subject">Subject *</label>
            <input
              type="text"
              id="email-subject"
              value={emailForm.subject}
              onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
              placeholder="Email subject"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email-message">Message *</label>
            <textarea
              id="email-message"
              value={emailForm.message}
              onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
              placeholder="Email message"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={sendingEmail}
          >
            {sendingEmail ? 'Sending...' : 'Send Email'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
          Note: Make sure SMTP credentials are configured in the backend .env file.
        </p>
      </div>
    </div>
  )
}

export default LeadDetail



