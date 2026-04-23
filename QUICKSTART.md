# Quick Start Guide

## 5-Minute Setup

### Step 1: Set Environment Variables

In Vercel project settings (Settings → Vars), add:

```
MONGODB_URI = mongodb+srv://username:password@cluster.mongodb.net/skills_volunteer_db
JWT_SECRET = your-random-secret-key-here-min-32-chars
NEXT_PUBLIC_API_URL = http://localhost:3000
NODE_ENV = development
```

### Step 2: Install & Run

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Step 3: Access the App

Open http://localhost:3000 in your browser

---

## Test the Application

### Create Test Accounts

1. **Worker Account**
   - Go to `/register`
   - Name: "John Worker"
   - Email: "worker@example.com"
   - Password: "password123"
   - Role: "Worker / Volunteer"

2. **Provider Account**
   - Name: "Jane Provider"
   - Email: "provider@example.com"
   - Password: "password123"
   - Role: "Service Provider"

3. **Organizer Account**
   - Name: "Mike Organizer"
   - Email: "organizer@example.com"
   - Password: "password123"
   - Role: "Organization / Organizer"

### Test Workflow

**As Provider:**
1. Login with provider account
2. Go to Dashboard → "Post New Job"
3. Create a job (e.g., "Plumbing repair in downtown")
4. Set hourly rate to $50
5. Add required skills: "plumbing, repairs"

**As Worker:**
1. Logout and login with worker account
2. Go to `/jobs` to see the posted job
3. Click "View Details & Apply"
4. Write a cover letter and submit
5. Check Dashboard to see your application

**As Provider (Review):**
1. Login with provider account
2. Go to Dashboard → "Review All Applications"
3. View worker's application
4. Click "Accept" or "Reject"

**As Organizer:**
1. Logout and login with organizer account
2. Go to Dashboard → "Create Campaign"
3. Create campaign (e.g., "Park Cleanup Drive")
4. Set target volunteers to 10
5. Set cause and duration

**As Worker (Volunteer):**
1. Login with worker account
2. Go to `/campaigns` to see campaigns
3. Click campaign and "Join Campaign"
4. Check Dashboard for volunteer activities

---

## Project Structure

```
/app
  /api              - REST API endpoints
  /dashboard        - Role-specific dashboards
  /jobs             - Job listing and details
  /campaigns        - Campaign listing and details
  /provider         - Provider-specific pages
  /organizer        - Organizer-specific pages
  /login & /register - Auth pages

/components
  /auth             - Login/Register forms
  /ui               - shadcn/ui components
  Navigation.tsx    - Navigation bar

/context
  AuthContext.tsx   - User authentication state

/lib
  mongodb.ts        - Database connection
  jwt.ts            - JWT utilities
  auth.ts           - Password hashing
  validation.ts     - Input validation
  api-client.ts     - API utility functions
```

---

## Key Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get user profile |
| GET | `/api/jobs` | List jobs |
| POST | `/api/jobs` | Create job |
| POST | `/api/jobs/[id]/apply` | Apply for job |
| GET | `/api/campaigns` | List campaigns |
| POST | `/api/campaigns` | Create campaign |
| POST | `/api/campaigns/[id]/volunteer` | Join campaign |
| GET | `/api/applications` | List applications |
| PUT | `/api/applications/[id]` | Update application |
| GET | `/api/volunteers` | List volunteers |

---

## Troubleshooting

**Port 3000 already in use?**
```bash
pnpm dev -- -p 3001
```

**MongoDB connection fails?**
- Check MONGODB_URI is correct
- Verify IP whitelist in MongoDB Atlas
- Test connection string in MongoDB Compass

**JWT token errors?**
- Clear browser localStorage: `localStorage.clear()`
- Logout and login again
- Verify JWT_SECRET in environment variables

**CORS errors?**
- Ensure NEXT_PUBLIC_API_URL matches your domain
- Check API_URL is accessible from frontend

---

## Features Overview

### Worker Features
✅ Browse jobs with filters  
✅ Apply for jobs  
✅ Browse volunteer campaigns  
✅ Join campaigns  
✅ Track applications & volunteer activities  

### Provider Features
✅ Post job listings  
✅ Manage applications  
✅ Accept/reject applicants  
✅ View job details  

### Organizer Features
✅ Create campaigns  
✅ Set volunteer targets  
✅ View volunteers  
✅ Manage campaigns  

---

## Database

Collections automatically created:
- `users` - User accounts
- `jobs` - Job postings
- `applications` - Job applications
- `campaigns` - Volunteer campaigns
- `volunteers` - Volunteer records

---

## Deployment to Vercel

1. Push code to GitHub
2. Connect repo to Vercel project
3. Add environment variables in Settings → Vars
4. Click "Deploy"

---

## API Response Examples

### Register/Login Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "worker"
  }
}
```

### Job List Response
```json
{
  "jobs": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Plumbing repair",
      "description": "Need experienced plumber...",
      "hourlyRate": 50,
      "location": "Downtown",
      "category": "plumbing",
      "applicantsCount": 3
    }
  ]
}
```

---

## Common Tasks

**Create a Job (as Provider)**
```
POST /api/jobs
{
  "title": "Kitchen repair",
  "description": "Fix leaky faucet",
  "category": "plumbing",
  "hourlyRate": 50,
  "location": "Downtown",
  "requiredSkills": ["plumbing", "repairs"]
}
```

**Apply for Job (as Worker)**
```
POST /api/jobs/[job-id]/apply
{
  "coverLetter": "I have 5 years of experience..."
}
```

**Create Campaign (as Organizer)**
```
POST /api/campaigns
{
  "name": "Community Cleanup",
  "description": "Clean up local park",
  "cause": "environment",
  "targetVolunteers": 20,
  "duration": "3 months",
  "location": "Central Park"
}
```

**Join Campaign (as Worker)**
```
POST /api/campaigns/[campaign-id]/volunteer
{
  "message": "Happy to help with cleanup!"
}
```

---

## Support

- 📖 See `SETUP.md` for detailed setup
- 📋 See `IMPLEMENTATION.md` for architecture details
- 🐛 Check environment variables if issues occur
- 🔐 Ensure MongoDB is properly configured

---

**You're all set! Start the dev server and explore the application.** 🚀
