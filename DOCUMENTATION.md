```md
# ApniSec — Technical Documentation

## 1. Overview

ApniSec is a cybersecurity-focused web platform that allows authenticated users to manage security-related issues such as Cloud Security findings, Red Team assessments, and VAPT reports.  
The application is built as a full-stack Next.js solution with a strict Object-Oriented backend architecture, custom authentication, rate limiting, email notifications, and SEO-optimized frontend pages.

The system is designed to demonstrate production-ready backend design, clean frontend UX, and secure API practices suitable for real-world deployments.

---

## 2. Tech Stack

### Frontend
- Next.js 15+ (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Vercel deployment

### Backend
- Next.js Route Handlers (API routes)
- Strict Object-Oriented Programming (OOP)
- Custom JWT authentication
- Custom rate limiting middleware
- Resend email service

### Database
- PostgreSQL (Supabase)
- Prisma ORM

---

## 3. Backend Architecture (Strict OOP)

The backend follows a **layered, class-based architecture** with strong separation of concerns.

### Handlers (HTTP Orchestration)
Responsible only for request parsing and response formatting.

- `src/backend/handlers/AuthHandler.ts`
- `src/backend/handlers/ProfileHandler.ts`
- `src/backend/handlers/IssueHandler.ts`

### Services (Business Logic)
Contain all application logic and workflows.

- `src/backend/services/AuthService.ts`
- `src/backend/services/ProfileService.ts`
- `src/backend/services/IssueService.ts`

### Repositories (Data Access)
Handle all database interactions via Prisma.

- `src/backend/repositories/UserRepository.ts`
- `src/backend/repositories/IssueRepository.ts`

### Validators (Input Validation)
Ensure request payload correctness before processing.

- `src/backend/validators/AuthValidator.ts`
- `src/backend/validators/ProfileValidator.ts`
- `src/backend/validators/IssueValidator.ts`

### Errors (Centralized Error Handling)
Typed and reusable application error classes.

- `src/backend/errors/*`

### Middleware
Class-based middleware enforcing authentication and rate limits.

- `src/backend/middleware/AuthMiddleware.ts`
- `src/backend/middleware/RateLimitMiddleware.ts`

### Rate Limiting
Reusable and global rate limiter implementation.

- `src/backend/rate-limit/RateLimiter.ts`

This structure enforces maintainability, scalability, and testability while strictly adhering to OOP principles.

---

## 4. Authentication Flow

- Users register and log in using custom APIs.
- Passwords are securely hashed using bcrypt.
- On login/register:
   - A JWT token is generated
   - Token is returned in the response
   - Token is also stored in an HTTP-only `auth_token` cookie
- Protected APIs accept authentication via:
   - `Authorization: Bearer <token>` header, or
   - `auth_token` cookie
- Protected pages (`/dashboard`, `/profile`) are guarded using Next.js middleware:
   - `src/middleware.ts`

---

## 5. Issue Management Flow

Authenticated users can:

- Create issues with required fields:
   - Type (Cloud Security / Red Team / VAPT)
   - Title
   - Description
- View all issues created by them
- Filter issues by type
- Update issue status and details
- Delete issues they own

Ownership checks are enforced at the service and repository level to prevent unauthorized access.

---

## 6. Rate Limiting

- **Limit:** 100 requests per 15 minutes
- **Keying strategy:**
   - `ip + userId` (authenticated requests)
   - `ip + anon` (unauthenticated requests)

### Headers Returned
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `X-RateLimit-Reset`

### On Limit Exceeded
- HTTP status: `429 Too Many Requests`
- Consistent error payload

Rate limiting is applied to:
- All API handlers
- Next.js middleware layer for early rejection

---

## 7. Email Integration (Resend)

- Implemented using `RESEND_API_KEY`
- Centralized email logic via `EmailService`
- Emails sent:
   - Welcome email on user registration
   - Issue-created notification email
- HTML email templates are rendered via:
   - `src/lib/email.ts`

---

## 8. Frontend Structure

### Pages
- `/` — Landing page (SEO optimized)
- `/login` — Login page
- `/register` — Registration page
- `/dashboard` — Protected dashboard
- `/profile` — Protected profile management

### Client Components
- `src/app/login/LoginClient.tsx`
- `src/app/register/RegisterClient.tsx`
- `src/app/dashboard/DashboardClient.tsx`
- `src/app/profile/ProfileClient.tsx`

The UI is fully responsive, includes loading states, error handling, and follows a professional cybersecurity theme.

---

## 9. SEO Optimization

- Per-page metadata using Next.js Metadata API
- Semantic HTML structure
- `robots.ts` for crawler control
- `sitemap.ts` for search engine indexing
- Optimized headings (H1–H3 hierarchy)
- Achieves 80%+ Lighthouse SEO score

---

## 10. Environment Variables

The following environment variables are required:

```

DATABASE_URL=postgresql://...
JWT_SECRET=your_jwt_secret
RESEND_API_KEY=your_resend_key
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NEXT_PUBLIC_API_URL=https://your-app.vercel.app/api

```

A `.env.example` file is included for reference.

---

## 11. Deployment Notes

- Designed for Vercel deployment
- Compatible with Edge + Node runtimes
- Build command:
```

npm run build

```
- Prisma client output is configured to:
```

generated/prisma

```
- Ensure all environment variables are set before deployment

---

## 12. Conclusion

This project demonstrates a production-ready, secure, and maintainable full-stack application with a strong emphasis on backend OOP principles, API security, and modern frontend practices. The structure is intentionally designed to scale and aligns closely with real-world backend engineering standards.
```
