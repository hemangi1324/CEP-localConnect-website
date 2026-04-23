# Skills & Volunteer Platform - Setup Guide

A full-stack application connecting service providers with those seeking help, and mobilizing volunteers for causes that matter.

## Overview

This application consists of:
- **React 19 Frontend** with Next.js 16 App Router
- **Node.js Backend** via Next.js API Routes
- **MongoDB Database** for data persistence
- **JWT Authentication** for secure user sessions
- **Role-based Access Control** (Worker, Provider, Organizer)

## Prerequisites

- Node.js 18+ and pnpm
- MongoDB instance (local or cloud)
- Environment variables configured

## Environment Setup

Before running the application, set the following environment variables in your Vercel project settings:

1. **MONGODB_URI** - Your MongoDB connection string
   ```
   mongodb+srv://username:password@cluster.mongodb.net/skills_volunteer_db?retryWrites=true&w=majority
   ```

2. **JWT_SECRET** - A secure random string for JWT signing
   ```
   your-secret-key-min-32-characters
   ```

3. **NEXT_PUBLIC_API_URL** - Your API base URL (for client-side requests)
   ```
   http://localhost:3000 (development)
   https://your-domain.com (production)
   ```

4. **NODE_ENV** - Environment mode
   ```
   development or production
   ```

## Installation & Running

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Run development server:**
   ```bash
   pnpm dev
   ```

3. **Open in browser:**
   ```
   http://localhost:3000
   ```

## Database Schema

The application automatically uses the following MongoDB collections:

### users
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ('worker' | 'provider' | 'organizer'),
  bio: String,
  location: String,
  skills: Array<String>,
  profileImage: String,
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### jobs
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  category: String ('plumbing' | 'electrical' | 'carpentry' | 'cleaning' | 'gardening' | 'tutoring' | 'other'),
  hourlyRate: Number,
  location: String,
  requiredSkills: Array<String>,
  providerId: ObjectId (reference to users),
  status: String ('active' | 'inactive'),
  applicantsCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### applications
```javascript
{
  _id: ObjectId,
  workerId: ObjectId (reference to users),
  jobId: ObjectId (reference to jobs),
  providerId: ObjectId (reference to users),
  coverLetter: String,
  status: String ('pending' | 'accepted' | 'rejected'),
  createdAt: Date,
  updatedAt: Date
}
```

### campaigns
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  cause: String ('education' | 'environment' | 'health' | 'community' | 'disaster' | 'elderly' | 'other'),
  targetVolunteers: Number,
  currentVolunteers: Number,
  duration: String,
  location: String,
  organizerId: ObjectId (reference to users),
  status: String ('active' | 'paused' | 'completed'),
  createdAt: Date,
  updatedAt: Date
}
```

### volunteers
```javascript
{
  _id: ObjectId,
  workerId: ObjectId (reference to users),
  campaignId: ObjectId (reference to campaigns),
  organizerId: ObjectId (reference to users),
  message: String,
  status: String ('accepted' | 'rejected'),
  joinedAt: Date,
  updatedAt: Date
}
```

## Architecture

### Authentication Flow
1. User registers with name, email, password, and role (worker/provider/organizer)
2. Password is hashed with bcrypt before storage
3. JWT token is generated upon successful login
4. Token is stored in localStorage and sent with each API request
5. AuthContext provides user state across the application

### API Endpoints

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

**Jobs (Provider):**
- `GET /api/jobs` - List all jobs with filters
- `POST /api/jobs` - Create new job (provider only)
- `GET /api/jobs/[id]` - Get job details
- `PUT /api/jobs/[id]` - Update job (owner only)
- `DELETE /api/jobs/[id]` - Delete job (owner only)
- `POST /api/jobs/[id]/apply` - Apply for job (worker only)

**Campaigns (Organizer):**
- `GET /api/campaigns` - List all campaigns with filters
- `POST /api/campaigns` - Create new campaign (organizer only)
- `GET /api/campaigns/[id]` - Get campaign details
- `PUT /api/campaigns/[id]` - Update campaign (owner only)
- `DELETE /api/campaigns/[id]` - Delete campaign (owner only)
- `POST /api/campaigns/[id]/volunteer` - Join campaign (worker only)

**Applications & Volunteers:**
- `GET /api/applications` - List applications (provider: their jobs, worker: their applications)
- `PUT /api/applications/[id]` - Update application status (provider only)
- `GET /api/volunteers` - List volunteers (organizer: their campaigns, worker: their volunteering)

## Project Structure

```
/app
  /api
    /auth
      /login
      /register
      /me
    /jobs
      /[id]
        /apply
      /route
    /campaigns
      /[id]
        /volunteer
      /route
    /applications
      /[id]
    /volunteers
  /dashboard
    /worker
    /provider
    /organizer
  /jobs
    /[id]
  /campaigns
    /[id]
  /provider
    /create-job
    /my-jobs
    /applications
  /organizer
    /create-campaign
    /my-campaigns
    /volunteers
  /login
  /register
  page.tsx (home)
  layout.tsx

/components
  /auth
    /LoginForm
    /RegisterForm
  /ui (shadcn components)
  Navigation

/context
  AuthContext (authentication state)

/lib
  /mongodb.ts (database connection)
  /jwt.ts (JWT utilities)
  /auth.ts (password hashing, token verification)
  /validation.ts (Zod schemas)
  /api-client.ts (API utility functions)
```

## Features by Role

### Worker
- Browse available jobs with filters
- Apply for jobs with cover letters
- Browse volunteer campaigns
- Join volunteer campaigns
- Track job applications and their status
- View volunteer activity history

### Provider
- Create and manage job postings
- Set hourly rates and required skills
- Review job applications
- Accept or reject applicants
- View all applicants for their jobs

### Organizer
- Create and manage volunteer campaigns
- Set volunteer targets and campaign duration
- View list of volunteers
- Track campaign progress
- Manage campaign details

## Deployment

To deploy to Vercel:

1. **Connect GitHub Repository** (Settings → Git)
2. **Add Environment Variables** (Settings → Vars)
3. **Deploy** (Click "Deploy" button)

The application will automatically build and deploy.

## Technology Stack

- **Frontend:** React 19, Next.js 16, Tailwind CSS
- **Backend:** Next.js API Routes, Node.js
- **Database:** MongoDB
- **Authentication:** JWT (jsonwebtoken)
- **Security:** bcryptjs for password hashing
- **Validation:** Zod for schema validation
- **UI Components:** shadcn/ui with Radix UI
- **Form Handling:** React Hook Form

## Security Considerations

1. **Passwords** are hashed with bcryptjs (10 salt rounds)
2. **JWT tokens** expire after 7 days
3. **API endpoints** verify JWT token for protected routes
4. **Role-based access control** ensures users can only access appropriate resources
5. **CORS** headers should be configured for production deployment
6. **HTTPS** should be enforced in production

## Future Enhancements

- Email verification for user accounts
- Payment processing for job completions
- User ratings and reviews
- Real-time notifications
- Admin dashboard for moderation
- Advanced search and filtering
- User profile completion tracking
- Job completion verification
- Dispute resolution system
- Analytics and reporting

## Troubleshooting

**Issue: MongoDB connection fails**
- Verify MONGODB_URI is correct
- Check IP whitelist in MongoDB Atlas
- Ensure network access is enabled

**Issue: JWT token invalid**
- Verify JWT_SECRET is set correctly
- Check token expiration
- Clear localStorage and re-login

**Issue: CORS errors**
- Configure CORS headers in API routes
- Verify API_URL environment variable
- Check origin settings

## Support

For issues or questions, refer to the specification document or contact the development team.
