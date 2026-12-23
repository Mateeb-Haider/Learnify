<div align="center">

<img src="client/app/icon.svg" width="72" height="72" alt="Learnify logo" />

# Learnify

**A full-stack learning platform for project-based courses in code, data and design.**

[Live site](https://learnify-learnify.vercel.app) · [Courses](https://learnify-learnify.vercel.app/courses)

![Next.js](https://img.shields.io/badge/Next.js-13-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-ioredis-DC382D?logo=redis&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white)

</div>

---

## Contents

1. [Overview](#overview)
2. [The problem](#the-problem)
3. [What Learnify does](#what-learnify-does)
4. [Architecture](#architecture)
5. [Tech stack](#tech-stack)
6. [Key engineering decisions](#key-engineering-decisions)
7. [Case study: recovering from a production outage](#case-study-recovering-from-a-production-outage)
8. [Case study: redesign and SEO](#case-study-redesign-and-seo)
9. [API reference](#api-reference)
10. [Running locally](#running-locally)
11. [Deployment](#deployment)
12. [What I'd do next](#what-id-do-next)

---

## Overview

Learnify is a learning management system (LMS) where students browse, buy and take video courses, and admins create courses, manage users and track sales. It's built as two apps in one repository:

| Part | Path | What it is |
| --- | --- | --- |
| **Client** | [`client/`](client) | Next.js 13 (App Router) front end, deployed on Vercel |
| **Server** | [`server/`](server) | Express + TypeScript REST API with Socket.IO, MongoDB and Redis |

## The problem

Most course sites fall into one of two traps: marketplaces that bury good courses under thousands of listings, or self-hosted course pages that look like an afterthought and don't show up in search. Learnify aims for the middle: a small, curated catalog where **every course is built around one real project**, with a store front that is fast, searchable and indexable.

Goals I set for the project:

- **Learner first:** find a course in seconds, see exactly what's inside before paying, and pick up where you left off.
- **Admin self-service:** create and edit courses, the home-page banner, categories and FAQ without touching code.
- **Resilient:** a failing cache or third-party service should degrade the experience, not take it down.
- **Discoverable:** pages render real content on the server with complete metadata, so search engines and link previews work.

## What Learnify does

### For learners

- **Search-first home page** with live course suggestions (keyboard navigable), popular topic shortcuts, and stats computed from real data.
- **Course catalog** with category tabs, level and price filters, and sorting by popularity, rating, date or price.
- **Course pages** with an outline grouped by section, what you'll learn, prerequisites, reviews and a sticky purchase box.
- **Accounts:** email sign-up with an activation code, or one-click Google / GitHub sign-in (NextAuth).
- **Payments** through Stripe; purchased courses unlock immediately.
- **Course player** (VdoCipher DRM video) with lesson Q&A, replies and course reviews.
- **Profile:** update details, avatar (Cloudinary) and password; see enrolled courses.
- **Light and dark themes**, responsive down to small phones.

### For admins

- Dashboard with **users, courses and orders analytics** (last 12 months, Recharts).
- Create / edit / delete courses, including lessons, links and suggestions.
- Manage users and roles, invoices, and the **hero banner, categories and FAQ** shown on the site.
- **Real-time notifications** over Socket.IO when an order is placed or a question is asked; read notifications are purged nightly by a cron job.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Next.js pages<br/>RTK Query cache]
  end

  subgraph Vercel
    SSR[Next.js server<br/>metadata · sitemap · SSR data]
    NA[NextAuth<br/>/api/auth/*]
  end

  subgraph API[Express API]
    R[Routes + auth middleware<br/>rate limiting]
    S[Socket.IO]
    C[node-cron]
  end

  DB[(MongoDB)]
  RD[(Redis<br/>cache + sessions)]
  EXT[Stripe · Cloudinary<br/>VdoCipher · SMTP]

  UI -->|REST, cookies| R
  UI <-->|websocket| S
  SSR -->|public course data| R
  UI --> NA
  NA -->|Google / GitHub OAuth| EXT
  R --> DB
  R -.->|cache-aside, optional| RD
  R --> EXT
  C --> DB
```

**Request flow for a course page**

1. Vercel renders `/course/[id]` on the server: it fetches the course once and produces the title, description, Open Graph image and `Course` structured data.
2. The browser hydrates; RTK Query fetches the same course and keeps it fresh.
3. The API checks Redis for the course. On a hit it returns immediately; on a miss (or if Redis is down) it reads MongoDB and refills the cache.

## Tech stack

| Layer | Choices |
| --- | --- |
| Front end | Next.js 13 App Router, React 18, TypeScript, Tailwind CSS, Redux Toolkit + RTK Query, NextAuth, next-themes, Formik + Yup, MUI (admin data grids), Recharts, lucide-react |
| Back end | Node.js, Express, TypeScript, Mongoose, ioredis, Socket.IO, node-cron, express-rate-limit, JWT (access + refresh tokens in HTTP-only cookies), bcrypt |
| Services | MongoDB, Redis (Upstash), Stripe, Cloudinary (images), VdoCipher (video), Nodemailer + EJS templates (email) |
| Delivery | Vercel (client), GitHub Actions deploy workflow, Docker / Procfile for the API |

## Key engineering decisions

**1. Two tokens, cookie-only.** Short-lived access tokens and longer refresh tokens are issued as HTTP-only cookies, so client JavaScript never touches them. The user session is also kept in Redis for fast lookups on every authenticated request.

**2. Redis is an accelerator, not a dependency.** Course reads use cache-aside. The Redis client is configured to fail fast (`enableOfflineQueue: false`, one retry, 5 s connect timeout) and every cache call goes through small helpers that turn errors into cache misses. If Redis disappears, requests fall through to MongoDB instead of hanging.

**3. Correct invalidation.** The cached course list is cleared whenever a course is created, edited or deleted, and the list itself expires after an hour as a safety net. Single courses are cached for a week and rewritten on every update.

**4. Server-rendered store front.** The home page fetches courses, categories and FAQ on the server (revalidated every 10 minutes) and passes them to the interactive client components as initial data. Visitors get content on first paint; crawlers get real HTML instead of a spinner.

**5. Fail visibly.** API calls time out after 15 s, and the catalog shows a clear "offline" message rather than skeletons that never resolve.

**6. Self-hosted fonts.** Inter and Fraunces ship with the app (`@fontsource-variable`) and load through `next/font/local`, so builds don't depend on reaching Google Fonts and there's no layout shift.

## Case study: recovering from a production outage

**Symptom.** The deployed site loaded, but the course list was empty and requests to the API never finished.

**Investigation.**

- DNS lookups showed both the hosted MongoDB cluster and the hosted Redis instance no longer existed: the free-tier services had been removed after a period of inactivity.
- The MongoDB failure was expected to error out. The hang wasn't. It came from the Redis client: by default ioredis queues commands while it reconnects, so every request that touched the cache waited forever for a server that would never come back.

**Fix.**

| Change | Effect |
| --- | --- |
| Fail-fast Redis options and `cacheGet` / `cacheSet` / `cacheDel` helpers | A dead cache now costs one failed attempt, then the request is served from MongoDB |
| Cache invalidation on create / edit / delete | New and edited courses show up immediately instead of after the cache expires |
| New Redis database and a fresh MongoDB | Data layer restored |
| Idempotent seed script (`npm run seed`) | 10 complete courses with lessons, reviews and ratings, plus the banner, categories and FAQ, in one command |

**Result.** With both databases healthy, the course list endpoint went from never responding to answering in about a second, and the API keeps working when Redis is unavailable.

**Lesson.** Optional dependencies need explicit timeouts and fallbacks. The default behavior of many clients ("wait and retry") is the right choice for a primary database and the wrong one for a cache.

## Case study: redesign and SEO

**Before.** The landing page used heavy gradients, blurred blobs and animated cards. It looked generic, the header had no brand mark, and the server sent every page as a full-screen loading spinner, so search engines indexed empty pages.

**Research.** I compared the patterns used by established learning platforms (Udemy, Coursera, Frontend Masters, edX): search comes first, then a catalog filtered by category, then plain course cards with rating, length and price, then real reviews. Current guidance also favors clean typography and restrained motion over decorative animation.

**Design system.**

- **Logo:** a green rounded tile with a white "L" (the learner's path) and a saffron dot at its tip (the moment something clicks). One SVG drives the header, footer, admin sidebar, favicon, Apple touch icon and the social share image.
- **Palette:** ink `#14181F`, paper `#FBFAF7`, brand green `#0B6E4F`, saffron `#F2B33D`. One accent, used sparingly.
- **Type:** Fraunces (display serif) for headings, Inter for interface text.
- **Interaction that earns its place:** live search suggestions, a featured course whose lesson checklist updates a progress bar, category tabs and filters, expandable FAQ and outline. No motion for its own sake, and `prefers-reduced-motion` is respected.

**SEO work.**

| Area | Implementation |
| --- | --- |
| Rendering | Root layout became a server component; the global "loading user" gate that replaced every page with a spinner was removed. Home page data is fetched on the server. |
| Metadata | Title template, description, keywords, canonical URLs, Open Graph and Twitter cards for every public route; per-course titles, descriptions and images from course data. |
| Structured data | `EducationalOrganization`, `WebSite` with `SearchAction`, `ItemList` of courses, `FAQPage`, and per course `Course` (offer, rating, workload) plus `BreadcrumbList`. |
| Crawling | `sitemap.xml` (static pages + every course), `robots.txt`, `noindex` on admin, profile and the course player. |
| Polish | Web app manifest, theme color, skip-to-content link, semantic landmarks and ARIA labels, native `<details>` so FAQ answers are in the HTML. |

**Bugs fixed along the way:** discount percentage showed "0.01% off" (wrong formula), reviewer avatars rendered as broken images, the preview video spun forever when no video existed and called a hard-coded `localhost` URL, the course page went blank if Stripe failed to load, and Google sign-in failed because `/api/auth/*` was being proxied to the backend.

## API reference

All routes are prefixed with `/api/v1`. 🔒 = signed-in user, 👑 = admin.

<details>
<summary><strong>Users</strong></summary>

| Method | Route | |
| --- | --- | --- |
| POST | `/registration` | Start sign-up, emails an activation code |
| POST | `/activate-user` | Confirm the code and create the account |
| POST | `/login` · GET `/logout` | Session |
| GET | `/refresh` | New access token |
| GET | `/me` | 🔒 Current user |
| POST | `/social-auth` | Google / GitHub sign-in |
| PUT | `/update-user-info` · `/update-user-password` · `/update-user-avatar` | 🔒 Profile |
| GET | `/get-users` · PUT `/update-user` · DELETE `/delete-user/:id` | 👑 User management |

</details>

<details>
<summary><strong>Courses</strong></summary>

| Method | Route | |
| --- | --- | --- |
| GET | `/get-all-courses` | Public catalog (cached) |
| GET | `/get-course/:id` | Public course details (cached) |
| GET | `/get-course-content/:id` | 🔒 Full content for purchasers |
| PUT | `/add-question` · `/add-answer` · `/add-review/:id` | 🔒 Q&A and reviews |
| PUT | `/add-reply` | 👑 Reply to a review |
| POST | `/create-course` · PUT `/edit-course/:id` · DELETE `/delete-course/:id` | 👑 Manage courses |
| GET | `/get-courses` | 👑 All courses for the dashboard |
| POST | `/getVdoCipherOTP` | Video playback token |

</details>

<details>
<summary><strong>Orders, layout, notifications, analytics</strong></summary>

| Method | Route | |
| --- | --- | --- |
| GET | `/payment/stripepublishablekey` · POST `/payment/new` | Stripe |
| POST | `/create-order` | 🔒 Record a purchase |
| GET | `/get-orders` | 👑 |
| GET | `/get-layout/:type` | Banner, Categories or FAQ |
| POST | `/create-layout` · PUT `/edit-layout` | 👑 |
| GET | `/get-all-notifications` · PUT `/update-notification/:id` | 👑 |
| GET | `/get-users-analytics` · `/get-courses-analytics` · `/get-orders-analytics` | 👑 |

</details>

## Running locally

**Requirements:** Node.js 20+, a MongoDB instance (local Docker is fine) and a Redis URL.

```bash
# MongoDB in Docker
docker run -d --name learnify-mongo -p 27017:27017 -v learnify-mongo-data:/data/db mongo:latest
```

**Server** (`server/.env`)

```env
PORT=8000
DB_URI=mongodb://localhost:27017/learnify
REDIS_URL=rediss://default:<password>@<host>:6379
ACCESS_TOKEN=...            REFRESH_TOKEN=...
ACTIVATION_SECRET=...
CLOUD_NAME=...  CLOUD_API_KEY=...  CLOUD_SECRET_KEY=...
SMTP_HOST=...  SMTP_PORT=...  SMTP_SERVICE=...  SMTP_MAIL=...  SMTP_PASSWORD=...
STRIPE_PUBLISHABLE_KEY=...  STRIPE_SECRET_KEY=...
VDOCIPHER_API_SECRET=...
```

```bash
cd server
npm install
npm run seed   # optional: sample courses, banner, categories and FAQ
npm run dev    # http://localhost:8000
```

**Client** (`client/.env`)

```env
NEXT_PUBLIC_SERVER_URI=http://localhost:8000/api/v1/
NEXT_PUBLIC_SOCKET_SERVER_URI=http://localhost:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=...
GOOGLE_CLIENT_ID=...  GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...  GITHUB_CLIENT_SECRET=...
```

```bash
cd client
npm install
npm run dev    # http://localhost:3000
```

For Google sign-in, add `http://localhost:3000/api/auth/callback/google` (and your production equivalent) as an authorized redirect URI in Google Cloud Console.

## Deployment

- **Client:** Vercel project `learnify`, production at **https://learnify-learnify.vercel.app**. Pushes to `main` that touch `client/` deploy through [`.github/workflows/deploy-client.yml`](.github/workflows/deploy-client.yml). The canonical URL comes from `NEXT_PUBLIC_SITE_URL`, falling back to Vercel's production domain.
- **Server:** any Node host or container platform (`server/Dockerfile`, `server/Procfile`). Point the client's `NEXT_PUBLIC_SERVER_URI` and `NEXT_PUBLIC_SOCKET_SERVER_URI` at it, and add the client's domain to the CORS `origin` list in `server/app.ts`.

## What I'd do next

- A free-enrollment path, so free courses don't go through the payment flow.
- Course progress tracking and certificates generated on completion.
- Full-text search on the server (MongoDB Atlas Search) once the catalog grows.
- End-to-end tests for sign-up, purchase and course access.

---

<div align="center">Built by <a href="https://github.com/Mateeb-Haider">Mateeb Haider</a>.</div>
