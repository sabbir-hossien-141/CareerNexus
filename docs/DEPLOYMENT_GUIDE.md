# CareerNexus — Production & Student-Friendly Cloud Deployment Guide

**Document Version:** 1.0.0  
**Last Verified Against Provider Terms & Quotas:** November 2026  

---

## 1. Recommended Free-Tier / Student-Friendly Architecture

CareerNexus is engineered as a decoupled React SPA (`dist/`) + Node.js/Express REST API (`backend/src/server.ts`) + PostgreSQL (`Prisma ORM`). This allows hosting every layer on free-tier student-friendly cloud platforms:

```text
[ Browser User ]
       │
       ├──▶ Static SPA (React 19 + Vite) ──▶ Vercel (Hobby Free Tier)
       │         VITE_API_URL=https://<api>.onrender.com/api
       │
       └──▶ REST API (Node 20 + Express + PDFKit) ──▶ Render Web Service (Free Tier)
                 ├──▶ Managed PostgreSQL 16 ──▶ Neon Postgres (Free Tier)
                 ├──▶ AI Career Engine ──────▶ Google Gemini API (Free / Pay-as-you-go)
                 ├──▶ Payment Rails ─────────▶ NexusPay Sandbox (Demo) / Stripe (Prod)
                 └──▶ CV PDF Exports ────────▶ Memory-Streamed Buffers (no disk state)
```

---

## 2. Current Service Free-Tier Capabilities & Verified Limitations

Before deploying on free plans, review the current service constraints verified as of 2025–2026:

| Component | Recommended Provider | Free-Tier Allowance | Verified Limitations & Architectural Impact |
|---|---|---|---|
| **Frontend Static SPA** | **Vercel (Hobby Plan)** | 100 GB bandwidth/mo, 1M CDN requests/mo, custom HTTPS domains | **Strict non-commercial personal/academic use only**; Hobby plan retains 3 recent deployments; Vite static SPA avoids serverless CPU caps. |
| **Backend API Server** | **Render (Free Web Service)** | 750 free instance hours/mo workspace pool, auto TLS, Git auto-deploy | **15-minute inactivity spin-down** (~30–60s cold start on wake); **512 MB RAM / 0.1 CPU**; **ephemeral local filesystem** (files on disk vanish on restart). Render's bundled Free Postgres expires after **30 days**, so use Neon instead. |
| **PostgreSQL Database** | **Neon Postgres (Free Tier)** | 1 GB storage per project (20 GB account cap), 100 CU-hours/mo, scales to 2 CU burst | Auto **scales-to-zero after 5 minutes** of inactivity (adds ~1–2s cold wake on first DB query); writes fail cleanly without overage fees if the 1 GB cap is reached. |
| **File Storage (CV PDFs)** | **In-Memory PDFKit Stream** *(Cloudflare R2 / AWS S3 for Prod)* | Zero disk usage (`PDF_STORAGE_MODE="memory-stream"`) | Ideal for Render's ephemeral filesystem because PDFs are generated and streamed directly in HTTP responses without writing to disk. For persisted user uploads/avatars in production, add S3 or Cloudflare R2 (10 GB/mo free). |
| **AI Provider** | **Google Gemini API** | Free tier rate-limited developer quota via Google AI Studio | Rate-limited per minute; `ai.service.ts` automatically falls back to `deterministicAiService` after `4000ms` timeout or quota error so the app never crashes. |
| **Payment Provider** | **NexusPay Sandbox** *(Stripe Checkout for Prod)* | Free unlimited sandbox states | Must only be used for capstone/demo verification. Commercial deployment requires replacing `DemoPaymentGateway` (`backend/src/services/payment.gateway.ts`) with Stripe/Razorpay + verified webhook secrets. |

---

## 3. Environment Separation: Development vs. Demo vs. Production

| Setting | Local Development | Capstone Cloud Demo | Hardened Production |
|---|---|---|---|
| `NODE_ENV` | `development` | `production` | `production` |
| **Database** | Local PostgreSQL (`localhost:5432`) or Offline Fallback | Neon Free Tier (`?sslmode=require`) | Dedicated Managed Postgres (Neon Pro / RDS / Cloud SQL) with automated backups |
| **AI Provider** | Optional `GEMINI_API_KEY` (Demo fallback active when unset) | Server-side `GEMINI_API_KEY` secret (fallback on quota limit) | Server-side `GEMINI_API_KEY` + usage monitoring & Redis cache |
| **Payment Gateway** | `DemoPaymentGateway` (`SUCCESS`/`FAILED`/`PENDING`) | `DemoPaymentGateway` (clearly badged Sandbox) | Real Stripe/PayPal SDK + verified webhook signature |
| **Demo Role Tokens (`demo-jwt-*-token`)** | Enabled for fast local QA | Optional (only for supervised instructor demo) | **MUST BE REMOVED / DISABLED** in `auth.middleware.ts` |
| **Rate Limit & Token Revocation Store** | In-memory (`security.ts` / `auth.middleware.ts`) | In-memory (single instance) | Shared Redis store across horizontal replicas |

---

## 4. Step-by-Step Deployment Blueprint

### Step A: Provision PostgreSQL on Neon
1. Create a free project at [neon.tech](https://neon.tech) (region closest to your backend, e.g., `us-east-1` or `ap-southeast-1`).
2. Copy the pooled/direct connection string:
   ```text
   postgresql://<user>:<password>@<ep-endpoint>.neon.tech/careernexus?sslmode=require
   ```
3. Push schema and seed data from your local workstation:
   ```powershell
   $env:DATABASE_URL="postgresql://<user>:<password>@<ep-endpoint>.neon.tech/careernexus?sslmode=require"
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

### Step B: Deploy Backend API on Render
1. Push the repository to GitHub (confirm `.env` is NOT tracked via `git status`).
2. In **Render Dashboard -> New -> Web Service**, connect your GitHub repository:
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run db:generate`
   - **Start Command:** `npm run start:backend`
   - **Health Check Path:** `/api/health`
3. Configure **Render Environment Variables** (never in Git):
   - `NODE_ENV=production`
   - `DATABASE_URL=<Neon SSL connection string>`
   - `JWT_SECRET=<64-char crypto random hex>`
   - `JWT_EXPIRES_IN=7d`
   - `CORS_ORIGIN=https://<your-vercel-app>.vercel.app`
   - `GEMINI_API_KEY=<your Gemini key or leave empty for demo mode>`
   - `PAYMENT_SECRET_KEY=<random webhook HMAC secret>`
   - `PDF_STORAGE_MODE=memory-stream`

### Step C: Deploy Frontend SPA on Vercel
1. In **Vercel Dashboard -> Add New Project**, import the same GitHub repository:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Add **Environment Variable**:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
   - `VITE_APP_ENV=production`
3. Deploy and verify:
   - `https://<your-render-service>.onrender.com/api/health` returns `200 OK` with `database.status: "connected"`.
   - `https://<your-vercel-app>.vercel.app` loads cleanly without CORS errors.

### Step D: Pre-Production Security Checklist (Before Public Launch)
- [ ] Disable static `demo-jwt-*-token` bypasses in `backend/src/middleware/auth.middleware.ts`.
- [ ] Replace seeded passwords (`password123`) or remove demo seed accounts from production DB.
- [ ] Rotate `JWT_SECRET` and `PAYMENT_SECRET_KEY` to 64+ char CSPRNG secrets.
- [ ] Enforce strict `CORS_ORIGIN` containing only your verified production frontend domain.
- [ ] Enable automated Neon/PostgreSQL backups and monitor Neon 1 GB free-tier storage threshold.

---

## 5. Deployment Status Notice

In accordance with engineering verification standards: **this workspace has been verified locally (production Vite build `npm run build`, type check `npm run lint`, 129/129 automated tests `npm test`, and live local Chromium verification on `http://localhost:3000`). External cloud deployments to Vercel, Render, and Neon have NOT been executed from this sandbox environment** and require executing Steps A–C under your own cloud accounts.
