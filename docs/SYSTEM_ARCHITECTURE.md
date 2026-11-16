# CareerNexus - System Architecture & Technical Design

**Version:** 1.0.0  
**Target:** Full-Stack Web Application  
**Runtime:** Node.js (v20+), Express.js, React 19, Vite, PostgreSQL / Prisma ORM  

---

## 1. High-Level Architectural Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             CLIENT LAYER (Browser)                          │
│                                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                    React 19 + Vite SPA (Port 3000)                  │   │
│   │                                                                     │   │
│   │  ┌────────────────┐ ┌────────────────┐ ┌──────────────────────────┐ │   │
│   │  │ Student Portal │ │ Company Portal │ │ Admin & Owner Dashboard  │ │   │
│   │  │  - Self Dev    │ │  - Job Postings│ │  - User & Content Mgmt   │ │   │
│   │  │  - Job Seeker  │ │  - Pipeline    │ │  - Audit Logs & Metrics  │ │   │
│   │  └────────────────┘ └────────────────┘ └──────────────────────────┘ │   │
│   │  ┌───────────────────────────────────────────────────────────────┐  │   │
│   │  │ Global State & Context: AuthContext, RoleContext, API Client  │  │   │
│   │  └───────────────────────────────────────────────────────────────┘  │   │
│   └───────────────────────────────────┬─────────────────────────────────┘   │
└───────────────────────────────────────┼─────────────────────────────────────┘
                                        │ REST API (JSON / Bearer JWT)
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND APPLICATION LAYER                         │
│                                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                   Express.js Application Engine                     │   │
│   │                                                                     │   │
│   │  ┌───────────────────────────────────────────────────────────────┐  │   │
│   │  │ Middlewares: CORS, RequestLogger, RateLimiter, CentralError   │  │   │
│   │  └───────────────────────────────┬───────────────────────────────┘  │   │
│   │                                  ▼                                  │   │
│   │  ┌───────────────────────────────────────────────────────────────┐  │   │
│   │  │ Security & RBAC: verifyToken, authorizeRoles(Role...)         │  │   │
│   │  └───────────────────────────────┬───────────────────────────────┘  │   │
│   │                                  ▼                                  │   │
│   │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────────┐  │   │
│   │  │ Auth Routes  │ │ Profile API  │ │ Job & App API│ │ AI Service │  │   │
│   │  │  & AuthCtrl  │ │  & ProfCtrl  │ │  & Recruiter │ │  & Gateway │  │   │
│   │  └──────────────┘ └──────────────┘ └──────────────┘ └────────────┘  │   │
│   │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────────┐  │   │
│   │  │ Learning API │ │ Payment API  │ │ Admin Routes │ │ Audit Logs │  │   │
│   │  └──────────────┘ └──────────────┘ └──────────────┘ └────────────┘  │   │
│   └───────────────────────────────────┬─────────────────────────────────┘   │
└───────────────────────────────────────┼─────────────────────────────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
         ┌───────────────────────────────┐ ┌───────────────────────┐
         │     DATA ACCESS LAYER         │ │   EXTERNAL SERVICES   │
         │                               │ │                       │
         │   Prisma ORM Client           │ │  - Gemini 2.5 API     │
         │   + Repository Abstraction    │ │  - Payment Sandbox    │
         │   ┌───────────────────────┐   │ │  - PDF Renderer       │
         │   │ PostgreSQL Database   │   │ └───────────────────────┘
         │   │ (Relational Schema)   │   │
         │   └───────────────────────┘   │
         └───────────────────────────────┘
```

---

## 2. Directory Structure Conventions

```
CareerNexus/
├── docs/                      # Architectural & Specification Documentation
│   ├── PROJECT_ANALYSIS.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_SPECIFICATION.md
│   ├── IMPLEMENTATION_PLAN.md
│   └── REQUIREMENTS_TRACEABILITY.md
├── backend/                   # Node.js + Express Backend
│   ├── prisma/
│   │   ├── schema.prisma      # Unified database schema
│   │   └── seed.ts            # Master seed script with all 5 actor personas
│   └── src/
│       ├── config/            # DB client, env vars, CORS configuration
│       ├── middleware/        # auth, roleGuard, errorHandler, logger
│       ├── routes/            # Express route modules
│       ├── controllers/       # HTTP controller methods
│       ├── services/          # Pure business logic and third-party APIs
│       ├── validators/        # Request payload validators
│       ├── utils/             # Password hashing, JWT helpers, standard response
│       ├── app.ts             # Express app instance and middleware mounting
│       └── server.ts          # Standalone server runner (Port 5000)
├── src/                       # React 19 Frontend SPA
│   ├── assets/                # Icons, logos, branding assets
│   ├── components/            # Reusable UI widgets, badges, cards, navigation
│   ├── context/               # AuthContext, NotificationContext
│   ├── hooks/                 # Custom reactive hooks (useAuth, useRole)
│   ├── layouts/               # DashboardLayout, AuthLayout, PublicLayout
│   ├── pages/                 # Full feature views across student, company, admin
│   ├── routes/                # Router definitions, ProtectedRoute wrappers
│   ├── services/              # Axios API client instances and endpoint methods
│   ├── utils/                 # Formatting, role definitions, UI helpers
│   ├── App.tsx                # App root with providers and router
│   ├── index.css              # Tailwind CSS styling and theme variables
│   └── main.tsx               # Client entry point
├── .env.example               # Root environment configuration
├── package.json               # Master package configuration
└── vite.config.ts             # Vite bundler configuration with backend integration
```

---

## 3. Communication & State Flow

1. **Client-Server Contract:**
   - Standard RESTful API over HTTPS/HTTP.
   - All protected requests pass a JWT in the `Authorization: Bearer <token>` header.
   - Standard unified API response format:
     ```json
     {
       "success": true,
       "message": "Resource retrieved successfully",
       "data": { ... },
       "meta": { "timestamp": "2026-11-05T08:00:00Z" }
     }
     ```
   - Errors follow RFC 7807 structured format:
     ```json
     {
       "success": false,
       "error": {
         "code": "VALIDATION_FAILED",
         "message": "The application submission has missing fields.",
         "details": ["resumeId is required"]
       }
     }
     ```

2. **Cross-Origin Resource Sharing (CORS):**
   - Configured via Express `cors` middleware with configurable allowed origins (`http://localhost:3000`, `http://localhost:5173`, etc.).
   - Exposed headers include `Authorization` and `Content-Type`.

3. **Dual-Mode Serving:**
   - In development within the AI Studio unified container, Vite mounts the Express app onto `/api` seamlessly via dev-server middleware.
   - In local Windows or production execution, the backend can run as an independent microservice on port 5000 via `npm run dev:backend`.
