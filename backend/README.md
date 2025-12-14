# LeadSense Backend

FastAPI backend for the LeadSense lead management system.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Set Up PostgreSQL Database

1. Install PostgreSQL if not already installed
2. Create a database:
   ```sql
   CREATE DATABASE leadsense;
   ```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Edit `.env` and update:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `SMTP_*`: Your email service credentials (optional, only needed for email sending)

### 4. Run the Application

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

## API Endpoints

- `POST /leads` - Create a new lead
- `GET /leads` - Get all leads (with optional filters: category, status)
- `GET /leads/{id}` - Get a single lead
- `PUT /leads/{id}` - Update a lead
- `DELETE /leads/{id}` - Delete a lead
- `POST /leads/upload-csv` - Upload leads from CSV
- `POST /leads/{id}/email` - Send email to a lead

## Database Schema

The `leads` table includes:
- Basic info: name, email, phone, company
- Lead details: source, budget, interest_level
- Status: status, last_contacted
- Calculated: score, category
- Timestamps: created_at



