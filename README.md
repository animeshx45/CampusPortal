# CampusPortal

A full-stack **Campus Events & Placement Management Portal** built with **Spring Boot**, **React**, **MySQL**, **Redis**, and **Spring AI** — designed to unify placement drives, club events, placement analytics, and student community discussions in one platform.

**Live Demo:** [campusportal-sandy.vercel.app](https://campusportal-sandy.vercel.app)

---

## Architecture Overview

```text
React + Tailwind CSS (Vercel)
        │  HTTPS / Vercel Proxy Rewrites
        ▼
Spring Boot REST API (Azure Container Instances · Docker/Jib)
   ├── Spring Security + Stateless JWT + 4-Role RBAC + Email OTP (SMTP)
   ├── Azure Database for MySQL (Spring Data JPA / Hibernate)
   ├── Azure Managed Redis (@Cacheable / @CacheEvict · 10-min TTL)
   ├── Server-Sent Events (SseEmitter) for Real-Time Alerts
   └── Spring AI + Groq Assistant
```

---

## Key Features

- **Authentication & Role-Based Access Control (RBAC)**
  - Stateless **JWT** authentication via `OncePerRequestFilter` and **BCrypt** password hashing.
  - **4 Roles:** `STUDENT`, `CLUB_COORDINATOR`, `TNP`, and `ADMIN` enforced with `@PreAuthorize`.
  - **Email OTP Verification** during onboarding using JavaMail SMTP with a 2-minute resend cooldown.
- **Placements & Eligibility Engine**
  - T&P Cell & Admins post and manage recruitment drives with package (LPA), minimum CGPA, allowed branches, deadlines, and company posters.
  - Automatic **student eligibility filtering** based on branch and CGPA, plus interactive **Placement Analytics** bar charts.
- **Events, Clubs & Archives**
  - Club Coordinators and Admins manage campus clubs and events with category filters, detail modals, and archived records.
- **Community & Interview Experiences**
  - Students and alumni share interview experiences and campus posts with **author-only Edit & Delete** enforced on the backend via JWT identity.
- **Performance & Real-Time Updates**
  - **Redis Caching** (`@Cacheable` / `@CacheEvict`, 10-minute TTL) on high-traffic endpoints (Events, Clubs, Placements, Statistics).
  - **Server-Sent Events (`SseEmitter`)** streaming live notifications to connected users without polling.
- **AI Campus Assistant & Feedback**
  - Integrated **Spring AI + Groq** chatbot for quick campus and placement queries, plus an in-app feedback modal backed by SMTP mail.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java, Spring Boot, Spring Security, JWT, Spring Data JPA, Hibernate, Spring AI (Groq), JavaMail SMTP, SSE (`SseEmitter`) |
| **Database & Cache** | MySQL 8, Redis (Spring Cache) |
| **Frontend** | React, Vite, Tailwind CSS, Axios, Lucide Icons |
| **DevOps & Cloud** | Docker / Jib, Microsoft Azure (Container Instances, Database for MySQL, Managed Redis), Vercel |

---

## Repository Structure

```text
CampusPortal/
├── campus-portal-backend/    # Spring Boot REST API, Security, JPA, Redis, SSE, Spring AI
└── campus-portal-frontend/   # React + Vite + Tailwind CSS SPA + Vercel proxy config
```

---

## Local Development

### 1. Backend (`campus-portal-backend`)
Configure environment variables (or update `src/main/resources/application.properties`):
- `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
- `SPRING_DATA_REDIS_HOST`, `SPRING_DATA_REDIS_PORT`
- `MAIL_USERNAME`, `MAIL_PASSWORD`, `GROQ_API_KEY`

Run the Spring Boot server:
```bash
cd campus-portal-backend
./mvnw spring-boot:run
```

### 2. Frontend (`campus-portal-frontend`)
```bash
cd campus-portal-frontend
npm install
npm run dev
```
By default, local development connects to `http://localhost:5050` (override with `VITE_API_BASE_URL` in `.env.local`).
