import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLeads, sendBulkEmail } from '../api/leads'

function BulkEmail() {
  const navigate = useNavigate()
  const [leads, setLeads] = useState([])
  const [selectedLeads, setSelectedLeads] = useState([])
  const [selectAll, setSelectAll] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [formData, setFormData] = useState({
    subject: '',
    message: ''
  })
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    try {
      setLoading(true)
      const data = await getLeads({ limit: 1000 })
      setLeads(data)
      // Select all leads by default
      setSelectedLeads(data.map(l => l.id))
      setSelectAll(true)
    } catch (err) {
      console.error('Failed to fetch leads:', err)
      setError('Failed to load leads')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedLeads([])
    } else {
      setSelectedLeads(leads.map(l => l.id))
    }
    setSelectAll(!selectAll)
  }

  const handleSelectLead = (leadId) => {
    if (selectedLeads.includes(leadId)) {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId))
      setSelectAll(false)
    } else {
      const newSelected = [...selectedLeads, leadId]
      setSelectedLeads(newSelected)
      if (newSelected.length === leads.length) {
        setSelectAll(true)
      }
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (selectedLeads.length === 0) {
      setError('Please select at least one lead to send email')
      return
    }

    if (!formData.subject || !formData.message) {
      setError('Please fill in both subject and message')
      return
    }

    setSending(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await sendBulkEmail(selectedLeads, formData.subject, formData.message)
      setSuccess(true)
      
      // Show success message
      setTimeout(() => {
        navigate('/dashboard')
      }, 3000)
    } catch (err) {
      setError(err.message || 'Failed to send emails')
      console.error(err)
    } finally {
      setSending(false)
    }
  }

  // Get first name from full name
  const getFirstName = (fullName) => {
    if (!fullName) return 'there'
    const parts = fullName.trim().split(' ')
    return parts[0] || 'there'
  }

  // Get last name from full name
  const getLastName = (fullName) => {
    if (!fullName) return ''
    const parts = fullName.trim().split(' ')
    return parts.length > 1 ? parts[parts.length - 1] : ''
  }

  // Preview email with personalization
  const getPreviewMessage = () => {
    if (leads.length === 0 || !formData.message) return formData.message

    const sampleLead = leads[0]
    const firstName = getFirstName(sampleLead.name)
    const lastName = getLastName(sampleLead.name)
    
    return formData.message
      .replace(/\{firstName\}/g, firstName)
      .replace(/\{lastName\}/g, lastName)
      .replace(/\{name\}/g, sampleLead.name)
      .replace(/\{email\}/g, sampleLead.email)
      .replace(/\{company\}/g, sampleLead.company || 'your company')
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading leads...</p>
      </div>
    )
  }

  return (
    <div className="bulk-email-page">
      <h2>📧 Send Bulk Email</h2>

      {success && (
        <div className="alert alert-success">
          Successfully sent {selectedLeads.length} email(s)! Redirecting to dashboard...
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="bulk-email-container">
        {/* Email Compose Section */}
        <div className="email-compose-section">
          <div className="card">
            <h3>✉️ Compose Email</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="subject">Subject *</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Enter email subject"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <div className="message-info">
                  <p>💡 Use these placeholders:</p>
                  <ul>
                    <li><code>{'{firstName}'}</code> - First name</li>
                    <li><code>{'{lastName}'}</code> - Last name</li>
                    <li><code>{'{name}'}</code> - Full name</li>
                    <li><code>{'{email}'}</code> - Email address</li>
                    <li><code>{'{company}'}</code> - Company name</li>
                  </ul>
                </div>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={`Hi {firstName},\n\nI hope this email finds you well...\n\nBest regards,\nYour Company`}
                  rows="10"
                  required
                />
              </div>

              <div className="email-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary btn-send"
                  disabled={sending || selectedLeads.length === 0}
                >
                  {sending ? '📤 Sending...' : `📤 Send to ${selectedLeads.length} Lead(s)`}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/dashboard')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          {/* Email Preview */}
          {formData.message && leads.length > 0 && (
            <div className="card email-preview">
              <h3>👀 Email Preview</h3>
              <p className="preview-note">This is how the email will look for the first lead:</p>
              <div className="preview-content">
                <div className="preview-header">
                  <strong>To:</strong> {leads[0].email} ({leads[0].name})
                </div>
                <div className="preview-subject">
                  <strong>Subject:</strong> {formData.subject}
                </div>
                <div className="preview-body">
                  {getPreviewMessage()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recipients Section */}
        <div className="recipients-section">
          <div className="card">
            <div className="recipients-header">
              <h3>👥 Recipients ({selectedLeads.length}/{leads.length})</h3>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={handleSelectAll}
                />
                <span>Select All</span>
              </label>
            </div>

            {leads.length === 0 ? (
              <div className="empty-state-small">
                <p>📭 No leads available</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/add-lead')}
                >
                  Add Leads
                </button>
              </div>
            ) : (
              <div className="recipients-list">
                {leads.map((lead) => (
                  <div 
                    key={lead.id} 
                    className={`recipient-item ${selectedLeads.includes(lead.id) ? 'selected' : ''}`}
                    onClick={() => handleSelectLead(lead.id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedLeads.includes(lead.id)}
                      onChange={() => handleSelectLead(lead.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="recipient-info">
                      <div className="recipient-name">
                        {lead.name}
                        <span className={`badge badge-${lead.category.toLowerCase()}`}>
                          {lead.category}
                        </span>
                      </div>
                      <div className="recipient-email">{lead.email}</div>
                      {lead.company && (
                        <div className="recipient-company">🏢 {lead.company}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BulkEmail
