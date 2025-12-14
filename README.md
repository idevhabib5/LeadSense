# LeadSense - Lead Management System

A beginner-friendly, production-ready web application for managing customer leads. LeadSense helps small businesses track leads, automatically calculate lead scores using rule-based logic, and send customized emails.

## Features

- ✅ **Lead Management**: Create, view, update, and delete leads
- ✅ **CSV Upload**: Bulk import leads from CSV files
- ✅ **Automatic Lead Scoring**: Rule-based scoring system (NO machine learning)
- ✅ **Lead Categorization**: Automatically categorizes leads as Hot, Warm, or Cold
- ✅ **Status Tracking**: Track lead status (New, Contacted, Converted, Lost)
- ✅ **Email Sending**: Send customized emails to leads via SMTP
- ✅ **Bulk Email**: Send personalized emails to all leads at once
- ✅ **User Authentication**: Login/signup system with user-specific data
- ✅ **Filtering**: Filter leads by category and status
- ✅ **Clean UI**: Simple, intuitive interface

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Relational database
- **SQLAlchemy** - ORM for database operations
- **Pydantic** - Data validation
- **SMTP** - Email sending

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **Axios** - HTTP client
- **React Router** - Navigation
- **LocalStorage** - User-specific data storage

## Project Structure

```
LeadSense/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # FastAPI application
│   │   ├── database.py       # Database configuration
│   │   ├── models.py         # SQLAlchemy models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── crud.py           # CRUD operations
│   │   ├── scoring.py        # Lead scoring logic
│   │   ├── email_service.py  # Email sending service
│   │   └── routes/
│   │       └── leads.py      # API routes
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── leads.js      # API client
│   │   ├── pages/
│   │   │   ├── Login.jsx      # Login/Signup page
│   │   │   ├── Home.jsx      # Home dashboard
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddLead.jsx
│   │   │   ├── UploadCSV.jsx
│   │   │   ├── BulkEmail.jsx # Bulk email feature
│   │   │   └── LeadDetail.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── sample_leads.csv          # Sample CSV file
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.11 or higher
- Node.js 18 or higher
- PostgreSQL database (optional - currently using localStorage)
- SMTP credentials (optional, only for email sending)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL database (optional):**
   ```sql
   CREATE DATABASE leadsense;
   ```

5. **Configure environment variables:**
   - Copy `.env.example` to `.env`:
     ```bash
     copy .env.example .env  # Windows
     cp .env.example .env    # macOS/Linux
     ```
   - Edit `.env` and update:
     - `DATABASE_URL`: Your PostgreSQL connection string
     - `SMTP_*`: Your email service credentials (optional)

6. **Run the backend:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   The API will be available at:
   - API: http://localhost:8000
   - API Docs: http://localhost:8000/docs
   - Health Check: http://localhost:8000/health

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at: http://localhost:5173

## Lead Scoring Logic

LeadSense uses a simple, rule-based scoring system:

### Scoring Rules

**Interest Level:**
- High → +40 points
- Medium → +25 points
- Low → +10 points

**Budget:**
- ≥ $10,000 → +40 points
- $5,000 - $9,999 → +30 points
- $1,000 - $4,999 → +20 points
- < $1,000 → +10 points

**Source:**
- Referral → +20 points
- Website → +15 points
- Ads → +10 points
- Cold Outreach → +5 points

### Categories

- **Hot**: Score ≥ 70
- **Warm**: Score 40-69
- **Cold**: Score < 40

## API Endpoints

- `POST /leads` - Create a new lead
- `GET /leads` - Get all leads (with optional filters: `?category=Hot&status=New`)
- `GET /leads/{id}` - Get a single lead
- `PUT /leads/{id}` - Update a lead
- `DELETE /leads/{id}` - Delete a lead
- `DELETE /leads` - Delete all leads
- `POST /leads/upload-csv` - Upload leads from CSV
- `POST /leads/{id}/email` - Send email to a lead

## CSV Upload Format

The CSV file should have the following columns:

| Column | Required | Valid Values |
|--------|----------|--------------|
| name | Yes | Any text |
| email | Yes | Valid email address |
| phone | No | Any text |
| company | No | Any text |
| source | Yes | Website, Referral, Ads, Cold Outreach |
| budget | Yes | Number (e.g., 5000) |
| interest_level | Yes | Low, Medium, High |
| status | No | New, Contacted, Converted, Lost (defaults to New) |

See `sample_leads.csv` for an example.

## Email Configuration

To enable email sending, configure SMTP settings in the backend `.env` file:

```env
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=your-email@gmail.com
```

**Note for Gmail users:** You need to use an "App Password" instead of your regular password. Generate one at: https://myaccount.google.com/apppasswords

## Usage

1. **Sign Up / Login:**
   - Create an account or login
   - Each user has their own private leads

2. **Add a Lead:**
   - Click "Add Lead" in the navigation
   - Fill in the form
   - Score and category are automatically calculated

3. **Upload CSV:**
   - Click "Upload CSV" in the navigation
   - Select a CSV file with the correct format
   - Leads will be imported automatically

4. **Send Bulk Email:**
   - Click "📧 Bulk Email" in the navigation
   - Compose email with placeholders: `{firstName}`, `{lastName}`, `{name}`, `{email}`, `{company}`
   - Select recipients
   - Click "Send"

5. **View Leads:**
   - Dashboard shows all leads
   - Use filters to view specific categories or statuses
   - Click "View" to see lead details

6. **Update Lead:**
   - View lead details
   - Change status using the dropdown
   - Update other fields (score recalculates automatically)

## Development

### Running in Development Mode

**Backend:**
```bash
cd backend
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm run dev
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/`.

## Database Schema

The `leads` table includes:

- **Basic Info**: name, email, phone, company
- **Lead Details**: source, budget, interest_level
- **Status**: status, last_contacted
- **Calculated**: score, category
- **Timestamps**: created_at

## Troubleshooting

### Backend Issues

- **Database connection error**: Check your `DATABASE_URL` in `.env`
- **Import errors**: Make sure all dependencies are installed (`pip install -r requirements.txt`)
- **Port already in use**: Change the port in the uvicorn command

### Frontend Issues

- **API connection error**: Make sure the backend is running on port 8000
- **CORS errors**: Backend CORS is configured for `localhost:5173` and `localhost:3000`
- **Module not found**: Run `npm install` in the frontend directory

### Email Issues

- **SMTP authentication failed**: Check your SMTP credentials
- **Email not sending**: Verify SMTP settings in `.env` file
- **Gmail issues**: Use App Password instead of regular password

## License

This project is open source and available for educational purposes.

## Contributing

This is a beginner-friendly project. Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## Support

For issues or questions, please check:
1. The API documentation at http://localhost:8000/docs
2. The code comments (extensively documented for beginners)
3. The troubleshooting section above

---

**Built with ❤️ for small businesses**
