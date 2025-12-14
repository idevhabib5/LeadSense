# LeadSense - Lead Management System

A modern, full-stack lead management application for small businesses with intelligent lead scoring and beautiful UI.

## 🎯 Features

- **Smart Lead Scoring**: Automatically scores leads based on budget, interest level, and source
- **Interactive Dashboard**: Beautiful, modern UI with real-time statistics
- **CSV Import**: Bulk import leads from CSV files
- **Lead Management**: Full CRUD operations for leads
- **Email Integration**: Send emails directly to leads
- **Category Filtering**: Filter leads by Hot, Warm, Cold categories
- **Status Tracking**: Track lead status (New, Contacted, Converted, Lost)
- **Responsive Design**: Works on all devices

## 🚀 Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **PostgreSQL**: Database with password authentication
- **SQLAlchemy**: ORM for database operations
- **Pydantic**: Data validation
- **Uvicorn**: ASGI server

### Frontend
- **React**: UI library
- **React Router**: Navigation
- **Axios**: HTTP client
- **Vite**: Build tool
- **Modern CSS**: Gradient backgrounds, animations, and responsive design

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

## 🔧 Setup Instructions

### 1. Database Setup

First, create the PostgreSQL database:

```bash
# Connect to PostgreSQL (password: 12345)
psql -U postgres -h localhost

# Create the database
CREATE DATABASE leadsense;

# Exit psql
\q
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env file (already configured with password 12345)
# DATABASE_URL=postgresql://postgres:12345@localhost:5432/leadsense

# Run database migrations (creates tables automatically)
python -c "from app.database import engine, Base; from app import models; Base.metadata.create_all(bind=engine)"

# Start the backend server
uvicorn app.main:app --reload
```

Backend will run on: **http://localhost:8000**
API Documentation: **http://localhost:8000/docs**

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Frontend will run on: **http://localhost:5173**

## 🎮 Usage

### Access the Application

1. Open your browser and go to: **http://localhost:5173**
2. You'll see the beautiful home screen with:
   - Welcome message
   - Quick action cards
   - Statistics overview
   - Recent leads
   - Features section

### Navigation

- **Home**: Dashboard overview with stats
- **Dashboard**: Full lead table with filtering
- **Add Lead**: Create a new lead manually
- **Upload CSV**: Import multiple leads at once

### Creating a Lead

1. Click "Add Lead" or the "Add New Lead" button
2. Fill in the form:
   - Name (required)
   - Email (required)
   - Phone (optional)
   - Company (optional)
   - Source (Website, Referral, Ads, Cold Outreach)
   - Budget (required)
   - Interest Level (Low, Medium, High)
   - Status (New, Contacted, Converted, Lost)
3. Click "Create Lead"

The lead will be automatically scored and categorized!

### Uploading CSV

1. Click "Upload CSV"
2. Review the CSV format requirements
3. Select your CSV file
4. Click "Upload CSV"

Example CSV format:
```csv
name,email,phone,company,source,budget,interest_level,status
John Doe,john@example.com,555-0101,Acme Corp,Website,15000,High,New
Jane Smith,jane@example.com,,Tech Inc,Referral,8000,Medium,New
```

### Filtering Leads

On the Dashboard:
- Filter by Category (Hot, Warm, Cold)
- Filter by Status (New, Contacted, Converted, Lost)
- View detailed lead information

## 📊 Lead Scoring System

Leads are automatically scored based on:

**Interest Level:**
- High: 40 points
- Medium: 20 points
- Low: 10 points

**Budget:**
- > $10,000: 40 points
- $5,000 - $10,000: 30 points
- $1,000 - $5,000: 20 points
- < $1,000: 10 points

**Source:**
- Referral: 20 points
- Website: 15 points
- Ads: 10 points
- Cold Outreach: 5 points

**Categories:**
- **Hot**: Score ≥ 70 (🔥)
- **Warm**: Score 40-69 (☀️)
- **Cold**: Score < 40 (❄️)

## 🎨 UI Features

- **Modern Design**: Gradient backgrounds and smooth animations
- **Interactive Cards**: Hover effects and transitions
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Color-Coded Badges**: Visual indication of lead status and category
- **Loading States**: Smooth loading indicators
- **Empty States**: Helpful messages when no data exists

## 🔌 API Endpoints

### Leads
- `GET /leads` - Get all leads (with optional filters)
- `POST /leads` - Create a new lead
- `GET /leads/{id}` - Get a single lead
- `PUT /leads/{id}` - Update a lead
- `DELETE /leads/{id}` - Delete a lead
- `POST /leads/upload-csv` - Upload CSV file
- `POST /leads/{id}/email` - Send email to lead

### Health
- `GET /health` - Check API health
- `GET /` - API information

## 🗄️ Database Schema

### Leads Table
- `id`: Primary key
- `name`: Lead name
- `email`: Email address (indexed)
- `phone`: Phone number (optional)
- `company`: Company name (optional)
- `source`: Lead source (enum)
- `budget`: Budget amount
- `interest_level`: Interest level (enum)
- `status`: Lead status (enum)
- `last_contacted`: Last contact date
- `score`: Calculated score
- `category`: Hot/Warm/Cold (enum)
- `created_at`: Creation timestamp

## 🔐 Configuration

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:12345@localhost:5432/leadsense
```

### Frontend (vite.config.js)
```javascript
// API URL is configured in src/api/leads.js
// Default: http://localhost:8000
```

## 🐛 Troubleshooting

### Backend Issues

**Database Connection Error:**
```bash
# Check PostgreSQL is running
psql -U postgres -h localhost

# Verify password is set to 12345
# If not, update .env file
```

**Import Error:**
```bash
# Install missing packages
pip install email-validator
pip install -r requirements.txt
```

### Frontend Issues

**API Connection Error:**
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify API_BASE_URL in `src/api/leads.js`

**Build Errors:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📝 Sample Data

A sample CSV file is included: `dummy_leads.csv`

You can upload this file to populate your database with test data.

## 🎉 Success Indicators

When everything is working correctly, you should see:

1. ✅ Backend running on http://localhost:8000
2. ✅ Frontend running on http://localhost:5173
3. ✅ Beautiful home screen with gradient background
4. ✅ Statistics showing lead counts
5. ✅ Able to add, view, edit, and delete leads
6. ✅ CSV upload working without errors
7. ✅ Smooth animations and transitions
8. ✅ Responsive design on all screen sizes

## 🚀 Deployment

### Backend (FastAPI)
- Use Gunicorn with Uvicorn workers
- Deploy to Heroku, AWS, or DigitalOcean
- Set environment variables for production

### Frontend (React)
- Build: `npm run build`
- Deploy to Vercel, Netlify, or AWS S3
- Update API URL for production

### Database
- Use managed PostgreSQL (AWS RDS, Heroku Postgres)
- Create production database
- Run migrations

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API docs at `/docs`
3. Check browser console for errors
4. Verify both servers are running

## 🎯 Quick Test

1. **Backend Health Check:**
   ```bash
   curl http://localhost:8000/health
   # Should return: {"status":"healthy"}
   ```

2. **Frontend Check:**
   - Open http://localhost:5173
   - Should see beautiful home screen

3. **Create Test Lead:**
   - Click "Add New Lead"
   - Fill form and submit
   - Should redirect to dashboard

4. **Upload CSV:**
   - Click "Upload CSV"
   - Upload `dummy_leads.csv`
   - Should see success message

## 🎨 Design Philosophy

- **User-First**: Clean, intuitive interface
- **Performance**: Fast load times and smooth interactions
- **Accessibility**: Semantic HTML and keyboard navigation
- **Modern**: Latest design trends and best practices
- **Responsive**: Works beautifully on all devices

---

**Built with ❤️ for small businesses**

Version: 1.0.0
Last Updated: December 2025
