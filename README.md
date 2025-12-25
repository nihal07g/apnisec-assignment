# ApniSec

For full project details (architecture, auth flow, rate limiting, deployment), see [DOCUMENTATION.md](DOCUMENTATION.md).

ApniSec is a Next.js application for managing cybersecurity issues across Cloud Security, VAPT, and Red Team Assessments.

## Tech stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL (Supabase compatible)
- JWT authentication (custom)
- Resend email service

## Setup

### 1) Install dependencies

```bash
npm install
```

### 2) Environment variables

Create a `.env` file in the project root:

```dotenv
DATABASE_URL=
JWT_SECRET=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_API_URL=
```

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: secret used to sign JWTs
- `RESEND_API_KEY`: Resend API key
- `RESEND_FROM_EMAIL`: email sender address (Resend supports `onboarding@resend.dev`)
- `NEXT_PUBLIC_APP_URL`: public base URL for SEO routes (e.g. `http://localhost:3000`)
- `NEXT_PUBLIC_API_URL`: public API base URL (for deployments using a separate API origin)

### 3) Prisma

Generate Prisma client:

```bash
npm run prisma:generate
```

Run migrations (local/dev):

```bash
npm run prisma:migrate
```

## Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
npm run start
```

## Deployment

This project is Vercel-ready.

- Configure environment variables in Vercel:
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `RESEND_API_KEY`
  - `RESEND_FROM_EMAIL`
  - `NEXT_PUBLIC_APP_URL`
  - `NEXT_PUBLIC_API_URL`
- Deploy with the default Next.js build settings.
