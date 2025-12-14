/**
 * API client for LeadSense.
 * Stores leads locally per user in localStorage for simplicity.
 * Each user has their own separate leads data.
 */

// Helper function to get current user's username
const getCurrentUsername = () => {
  const user = JSON.parse(localStorage.getItem('leadsense_current_user'))
  return user ? user.username : null
}

// Helper function to get storage key for current user's leads
const getUserLeadsKey = () => {
  const username = getCurrentUsername()
  return username ? `leadsense_leads_${username}` : null
}

// Helper function to get user's leads from localStorage
const getUserLeads = () => {
  const key = getUserLeadsKey()
  if (!key) return []
  
  const leadsData = localStorage.getItem(key)
  return leadsData ? JSON.parse(leadsData) : []
}

// Helper function to save user's leads to localStorage
const saveUserLeads = (leads) => {
  const key = getUserLeadsKey()
  if (!key) return
  
  localStorage.setItem(key, JSON.stringify(leads))
}

// Helper function to calculate lead score and category
const calculateLeadData = (lead) => {
  // Calculate score based on budget, interest level, and source
  let score = 0
  
  // Budget contribution (0-40 points)
  if (lead.budget >= 10000) score += 40
  else if (lead.budget >= 5000) score += 30
  else if (lead.budget >= 1000) score += 20
  else score += 10
  
  // Interest level contribution (0-40 points)
  if (lead.interest_level === 'High') score += 40
  else if (lead.interest_level === 'Medium') score += 25
  else score += 10
  
  // Source contribution (0-20 points)
  if (lead.source === 'Referral') score += 20
  else if (lead.source === 'Website') score += 15
  else if (lead.source === 'Ads') score += 10
  else score += 5
  
  // Determine category based on score
  let category = 'Cold'
  if (score >= 70) category = 'Hot'
  else if (score >= 40) category = 'Warm'
  
  return { score, category }
}

/**
 * Get all leads with optional filters
 */
export const getLeads = async (filters = {}) => {
  let leads = getUserLeads()
  
  // Apply filters
  if (filters.category) {
    leads = leads.filter(lead => lead.category === filters.category)
  }
  if (filters.status) {
    leads = leads.filter(lead => lead.status === filters.status)
  }
  
  // Apply pagination
  const skip = filters.skip || 0
  const limit = filters.limit || leads.length
  
  leads = leads.slice(skip, skip + limit)
  
  return leads
}

/**
 * Get a single lead by ID
 */
export const getLead = async (id) => {
  const leads = getUserLeads()
  const lead = leads.find(l => l.id === parseInt(id))
  
  if (!lead) {
    throw new Error('Lead not found')
  }
  
  return lead
}

/**
 * Create a new lead
 */
export const createLead = async (leadData) => {
  const leads = getUserLeads()
  
  // Generate new ID
  const newId = leads.length > 0 
    ? Math.max(...leads.map(l => l.id)) + 1 
    : 1
  
  // Calculate score and category
  const { score, category } = calculateLeadData(leadData)
  
  // Create new lead with calculated data
  const newLead = {
    ...leadData,
    id: newId,
    score,
    category,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
  
  // Add to leads array
  leads.push(newLead)
  saveUserLeads(leads)
  
  return newLead
}

/**
 * Update an existing lead
 */
export const updateLead = async (id, leadData) => {
  const leads = getUserLeads()
  const index = leads.findIndex(l => l.id === parseInt(id))
  
  if (index === -1) {
    throw new Error('Lead not found')
  }
  
  // Calculate new score and category
  const { score, category } = calculateLeadData(leadData)
  
  // Update lead
  leads[index] = {
    ...leads[index],
    ...leadData,
    score,
    category,
    updated_at: new Date().toISOString()
  }
  
  saveUserLeads(leads)
  return leads[index]
}

/**
 * Delete a lead
 */
export const deleteLead = async (id) => {
  let leads = getUserLeads()
  leads = leads.filter(l => l.id !== parseInt(id))
  saveUserLeads(leads)
}

/**
 * Delete all leads
 */
export const deleteAllLeads = async () => {
  const leads = getUserLeads()
  const count = leads.length
  
  saveUserLeads([])
  
  return { message: `Successfully deleted ${count} lead(s)`, count }
}

/**
 * Upload leads from CSV file
 */
export const uploadCSV = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = async (e) => {
      try {
        const text = e.target.result
        const lines = text.split('\n').filter(line => line.trim())
        
        if (lines.length < 2) {
          reject(new Error('CSV file is empty or invalid'))
          return
        }
        
        // Parse header
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
        
        // Required fields
        const requiredFields = ['name', 'email', 'source', 'budget', 'interest_level']
        const missingFields = requiredFields.filter(f => !headers.includes(f))
        
        if (missingFields.length > 0) {
          reject(new Error(`Missing required fields: ${missingFields.join(', ')}`))
          return
        }
        
        const leads = getUserLeads()
        const newLeads = []
        const errors = []
        
        // Parse each row
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue
          
          const values = line.split(',').map(v => v.trim())
          const leadData = {}
          
          headers.forEach((header, index) => {
            leadData[header] = values[index] || ''
          })
          
          // Validate and create lead
          try {
            if (!leadData.name || !leadData.email) {
              errors.push(`Row ${i + 1}: Missing name or email`)
              continue
            }
            
            // Generate new ID
            const allLeads = [...leads, ...newLeads]
            const newId = allLeads.length > 0 
              ? Math.max(...allLeads.map(l => l.id)) + 1 
              : 1
            
            // Parse budget
            const budget = parseFloat(leadData.budget) || 0
            
            // Calculate score and category
            const leadForCalc = {
              budget,
              interest_level: leadData.interest_level || 'Low',
              source: leadData.source || 'Website'
            }
            const { score, category } = calculateLeadData(leadForCalc)
            
            // Create lead object
            const newLead = {
              id: newId,
              name: leadData.name,
              email: leadData.email,
              phone: leadData.phone || null,
              company: leadData.company || null,
              source: leadData.source,
              budget,
              interest_level: leadData.interest_level,
              status: leadData.status || 'New',
              score,
              category,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
            
            newLeads.push(newLead)
          } catch (err) {
            errors.push(`Row ${i + 1}: ${err.message}`)
          }
        }
        
        // Save all new leads
        if (newLeads.length > 0) {
          saveUserLeads([...leads, ...newLeads])
        }
        
        if (errors.length > 0) {
          console.warn('CSV upload had errors:', errors)
        }
        
        resolve(newLeads)
      } catch (err) {
        reject(err)
      }
    }
    
    reader.onerror = () => {
      reject(new Error('Failed to read CSV file'))
    }
    
    reader.readAsText(file)
  })
}

/**
 * Send email to a lead (mock implementation)
 */
export const sendEmail = async (leadId, subject, message) => {
  // Mock email sending - in real app, this would call backend
  console.log(`Sending email to lead ${leadId}:`, { subject, message })
  
  return {
    success: true,
    message: 'Email sent successfully (mock)'
  }
}

/**
 * Send bulk email to multiple leads with personalization
 */
export const sendBulkEmail = async (leadIds, subject, messageTemplate) => {
  const leads = getUserLeads()
  const selectedLeads = leads.filter(lead => leadIds.includes(lead.id))
  
  if (selectedLeads.length === 0) {
    throw new Error('No leads selected')
  }
  
  // Helper to get first name from full name
  const getFirstName = (fullName) => {
    if (!fullName) return 'there'
    const parts = fullName.trim().split(' ')
    return parts[0] || 'there'
  }
  
  // Helper to get last name from full name
  const getLastName = (fullName) => {
    if (!fullName) return ''
    const parts = fullName.trim().split(' ')
    return parts.length > 1 ? parts[parts.length - 1] : ''
  }
  
  // Send personalized email to each lead
  const emailsSent = []
  
  for (const lead of selectedLeads) {
    const firstName = getFirstName(lead.name)
    const lastName = getLastName(lead.name)
    
    // Replace placeholders with actual data
    const personalizedMessage = messageTemplate
      .replace(/\{firstName\}/g, firstName)
      .replace(/\{lastName\}/g, lastName)
      .replace(/\{name\}/g, lead.name)
      .replace(/\{email\}/g, lead.email)
      .replace(/\{company\}/g, lead.company || 'your company')
    
    // Simulate email sending
    console.log(`Sending email to ${lead.email}:`, {
      to: lead.email,
      subject: subject,
      message: personalizedMessage
    })
    
    emailsSent.push({
      leadId: lead.id,
      leadName: lead.name,
      leadEmail: lead.email,
      status: 'sent',
      sentAt: new Date().toISOString()
    })
    
    // Small delay to simulate sending
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  return {
    success: true,
    count: emailsSent.length,
    emails: emailsSent,
    message: `Successfully sent ${emailsSent.length} email(s)`
  }
}



