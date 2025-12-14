import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadCSV } from '../api/leads'

function UploadCSV() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [uploadedCount, setUploadedCount] = useState(0)

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
    setError(null)
    setSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!file) {
      setError('Please select a CSV file')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await uploadCSV(file)
      setUploadedCount(result.length)
      setSuccess(true)
      setFile(null)
      
      // Reset file input
      e.target.reset()
      
      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        navigate('/dashboard')
      }, 3000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload CSV file. Please check the format.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Upload Leads from CSV</h2>

      {success && (
        <div className="alert alert-success">
          Successfully uploaded {uploadedCount} lead(s)! Redirecting to dashboard...
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h3>CSV Format</h3>
        <p style={{ marginBottom: '1rem' }}>
          Your CSV file should have the following columns:
        </p>
        <table style={{ marginBottom: '2rem' }}>
          <thead>
            <tr>
              <th>Column</th>
              <th>Required</th>
              <th>Valid Values</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>name</td>
              <td>Yes</td>
              <td>Any text</td>
            </tr>
            <tr>
              <td>email</td>
              <td>Yes</td>
              <td>Valid email address</td>
            </tr>
            <tr>
              <td>phone</td>
              <td>No</td>
              <td>Any text</td>
            </tr>
            <tr>
              <td>company</td>
              <td>No</td>
              <td>Any text</td>
            </tr>
            <tr>
              <td>source</td>
              <td>Yes</td>
              <td>Website, Referral, Ads, Cold Outreach</td>
            </tr>
            <tr>
              <td>budget</td>
              <td>Yes</td>
              <td>Number (e.g., 5000)</td>
            </tr>
            <tr>
              <td>interest_level</td>
              <td>Yes</td>
              <td>Low, Medium, High</td>
            </tr>
            <tr>
              <td>status</td>
              <td>No</td>
              <td>New, Contacted, Converted, Lost (defaults to New)</td>
            </tr>
          </tbody>
        </table>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="csv-file">Select CSV File</label>
            <input
              type="file"
              id="csv-file"
              accept=".csv"
              onChange={handleFileChange}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading || !file}>
              {loading ? 'Uploading...' : 'Upload CSV'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/home')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Example CSV</h3>
        <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
{`name,email,phone,company,source,budget,interest_level,status
John Doe,john@example.com,555-0101,Acme Corp,Website,15000,High,New
Jane Smith,jane@example.com,,Tech Inc,Referral,8000,Medium,New
Bob Johnson,bob@example.com,555-0202,,Ads,3000,Low,New`}
        </pre>
      </div>
    </div>
  )
}

export default UploadCSV



