# Next.js 15 Production Auth + CRUD

A production-grade fullstack app built with Next.js 15 App Router, TypeScript, MongoDB, JWT authentication, role-based authorization, and Server Actions.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your values

# 3. Run development server
npm run dev
```

## Tech Stack

- **Next.js 15** — App Router, Server Components, Server Actions
- **TypeScript** — Strict mode
- **MongoDB + Mongoose** — Database with connection pooling
- **JWT (jsonwebtoken)** — Token generation/verification
- **bcryptjs** — Password hashing
- **Zod** — Runtime schema validation
- **rate-limiter-flexible** — Rate limiting

## Project Structure

```
├── app/
│   ├── (auth)/                    # Auth route group (unauthenticated)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/               # Protected route group
│   │   ├── dashboard/page.tsx
│   │   ├── posts/
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   └── layout.tsx
│   ├── api/health/route.ts        # Health check endpoint
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home page
│   ├── globals.css
│   └── not-found.tsx
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx          # useActionState form
│   │   ├── RegisterForm.tsx
│   │   └── LogoutButton.tsx
│   └── posts/
│       ├── PostCard.tsx
│       ├── PostForm.tsx
│       └── DeletePostButton.tsx
├── lib/
│   ├── actions/                   # Server Actions
│   │   ├── auth.actions.ts
│   │   └── post.actions.ts
│   ├── auth/
│   │   ├── jwt.ts                 # Token generation/verification
│   │   ├── cookies.ts             # httpOnly cookie helpers
│   │   ├── session.ts             # requireAuth, requireRole
│   │   └── rate-limit.ts
│   ├── db/
│   │   ├── connect.ts             # Mongoose singleton
│   │   └── models/
│   │       ├── User.ts
│   │       └── Post.ts
│   ├── services/                  # Business logic
│   │   ├── auth.service.ts
│   │   └── post.service.ts
│   ├── validators/index.ts        # Zod schemas
│   ├── types/index.ts
│   └── errors/index.ts            # Custom error classes
└── middleware.ts                  # Route protection
```

## Environment Variables

```env
MONGODB_URI=mongodb://localhost:27017/nextjs-auth-posts
JWT_SECRET=your-secret-min-32-chars
JWT_EXPIRES_IN=7d
COOKIE_NAME=auth_token
COOKIE_MAX_AGE=604800
```

## Roles

| Action | user | admin |
|--------|------|-------|
| Read posts | ✅ | ✅ |
| Create post | ✅ | ✅ |
| Edit own post | ✅ | ✅ |
| Edit any post | ❌ | ✅ |
| Delete own post | ✅ | ✅ |
| Delete any post | ❌ | ✅ |
