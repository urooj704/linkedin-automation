# ⚡ Pulse — Autopilot LinkedIn Scheduler & AI Assistant

Pulse is a modern, premium full-stack Next.js and **InsForge** powered SaaS application designed to help creators grow their LinkedIn audience on autopilot. Generate engaging content ideas with AI, draft posts tailored to your personal brand voice, queue them up, and let our distributed scheduler publish them at peak times.

---

## 🚀 Key Features

*   **🤖 AI Ghostwriter & Content Board**: Generate highly engaging post ideas, punchy hooks, and unique angles tailored to your niche using advanced AI models.
*   **✍️ Tailored Post Formats**: Auto-generate full drafts in multiple formats, including *Personal Story*, *Tactical List*, *Contrarian Take*, *Case Study*, *Framework*, and *Data Drop*.
*   **📅 Intelligent Custom Scheduler**: Define your publishing calendar by timezone, active days, and either specific times of day or custom interval ranges.
*   **🔒 Secure LinkedIn OAuth Integration**: Authenticate with LinkedIn safely. OAuth tokens are encrypted and secured at rest using PostgreSQL Row-Level Security (RLS).
*   **⚡ Autopilot Background Worker**: A fault-tolerant Deno edge worker running on InsForge checks your queue every minute, handles automatic token refreshes, and publishes posts to LinkedIn.
*   **📊 Performance & Tracking**: Keep track of upcoming queues, sent posts, and monitor errors or retries with detailed logs.

---

## 🏗️ System Architecture

Pulse leverages Next.js on the frontend and InsForge on the backend to deliver a secure, serverless, and highly scalable architecture.

```mermaid
graph TD
    User([Creator / User]) <--> |Browser| NextJS[Next.js App Router Frontend]
    NextJS <--> |App Router API & Server Actions| InsForgeBaaS[InsForge BaaS Platform]
    
    subgraph InsForge Cloud
        InsForgeBaaS --> |Auth Session & RLS| Postgres[(PostgreSQL Database)]
        InsForgeBaaS --> |LLM Inference| AI_Service[InsForge AI API]
        Cron[Cron Trigger / Schedule] --> |Authorize Bearer| EdgeWorker[scheduler-tick Deno Edge Function]
        EdgeWorker <--> |Claim & Update Posts| Postgres
    end

    NextJS <--> |OAuth Handshake| LinkedInAuth[LinkedIn OAuth 2.0]
    EdgeWorker --> |Publish /rest/posts| LinkedInAPI[LinkedIn API v2]
```

---

## 📂 Project Directory Structure

```filepath
pulse/
├── app/                      # Next.js App Router Layer
│   ├── (auth)/               # User Sign-in, Sign-up, and Forgot Password layouts
│   ├── api/                  # API endpoints (LinkedIn OAuth, Webhooks)
│   ├── app/                  # Authenticated Dashboard Application
│   │   ├── _components/      # UI components (sidebar, main wrapper, dashboard views)
│   │   ├── content/          # Topic generation board & draft creator
│   │   ├── preferences/      # Tone of voice & writing categories config
│   │   ├── schedule/         # Posting queue & schedule time configuration
│   │   └── settings/         # Accounts and third-party developer integrations
│   ├── components/           # Marketing site landing page components (Hero, Features, Pricing, etc.)
│   └── globals.css           # Global stylesheets with Tailwind CSS v4 custom theme
├── insforge/                 # InsForge Edge Infrastructure
│   └── functions/
│       └── scheduler-tick/   # Deno Edge function triggered by cron scheduler
├── lib/                      # Shared business logic, database wrappers, and helpers
│   ├── ai-content.ts         # Generates post topics and full drafts via LLM
│   ├── auth.ts               # InsForge auth utilities
│   ├── creator-profile.ts    # Operations for managing creator details and preferences
│   ├── insforge.ts           # InsForge SDK Client initialization
│   ├── linkedin-connection.ts# Stores OAuth tokens and credentials in Postgres
│   ├── linkedin.ts           # API helpers for LinkedIn post publishing
│   └── scheduling.ts         # Computes queue slots, posting times, and claimed posts
└── migrations/               # Database schemas applied via InsForge CLI
```

---

## 🛠️ Database Schema

The system uses three primary tables in PostgreSQL:

### 1. `public.linkedin_connections`
Stores the OAuth access/refresh tokens for LinkedIn publishing, scoped securely via Row-Level Security (RLS) so users can only read or write their own connection.
*   `user_id`: UUID (Primary Key, references `auth.users(id)`)
*   `access_token` / `refresh_token`: Encrypted at rest
*   `expires_at`: Timestamptz (used for auto-refreshing expired tokens)

### 2. `public.posting_schedules`
Maintains the creator's publishing configuration (timezone, weekly active days, and preferred slots).
*   `user_id`: UUID (Primary Key, references `auth.users(id)`)
*   `timezone`: Timezone name (e.g. `America/New_York`)
*   `days_of_week`: Array of active days (`1 = Monday`, etc.)
*   `mode`: `'times'` (fixed slots) or `'interval'` (every X hours)
*   `times_of_day`: Array of time slots (e.g. `['09:00', '13:00']`)

### 3. `public.scheduled_posts`
A queue of posts scheduled to go live.
*   `id`: UUID (Primary Key)
*   `user_id`: UUID (references `auth.users(id)`)
*   `body`: Content body of the LinkedIn post
*   `status`: `'queued'`, `'publishing'`, `'published'`, `'failed'`, or `'cancelled'`
*   `scheduled_at`: Target publication timestamp
*   `attempts`: Number of failed retry attempts (capped at 3)

---

## ⚙️ Getting Started

### 📋 Prerequisites

*   **Node.js** (v18.x or later)
*   **pnpm** (preferred package manager)
*   **InsForge CLI** (`npx @insforge/cli`)

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Setup Environment Variables
Create a `.env.local` file in the root directory and define the following variables:
```env
# InsForge BaaS Variables
NEXT_PUBLIC_INSFORGE_URL=https://<your-project-appkey>.us-east.insforge.app
INSFORGE_ANON_KEY=<your-insforge-anon-key>

# Application URL (used for LinkedIn OAuth Redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# LinkedIn Developer Application Credentials
LINKEDIN_CLIENT_ID=<your-linkedin-client-id>
LINKEDIN_CLIENT_SECRET=<your-linkedin-client-secret>
```

### 3. Run Database Migrations
Deploy your table structures, indexes, and Row-Level Security policies to your PostgreSQL instance:
```bash
npx @insforge/cli db migrations up --all
```

### 4. Run the Dev Server
Launch the Next.js development server locally:
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) to view the landing page and log in.

---

## ⚡ Deployment & Background Publishing

To enable autopilot publishing, you must deploy the edge worker function and register environment secrets on InsForge.

### 1. Deploy the Edge Function
Run the following command to package and upload the Deno edge function:
```bash
npx @insforge/cli functions deploy scheduler-tick
```

### 2. Set Backend Environment Secrets
In the InsForge console (or via CLI secrets configuration), set the following environment variables so they are injected into Deno's environment:
*   `SCHEDULER_SECRET`: A secure random secret token. This is validated on incoming tick HTTP triggers to prevent unauthorized invocation.
*   `INSFORGE_ADMIN_KEY`: Project admin key (found in `.insforge/project.json` as `api_key`). Used to bypass RLS policies during background queue checking.
*   `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET`: LinkedIn developer app credentials used by the edge worker to refresh access tokens.

### 3. Setup Scheduler Trigger (Cron)
Configure a recurring cron schedule on the InsForge platform to hit your deployed edge function endpoint every minute:
*   **Endpoint**: `/functions/scheduler-tick`
*   **Schedule**: `* * * * *` (every minute)
*   **Headers**: Add `Authorization: Bearer <your-scheduler-secret>`

### Repository / InsForge Deployment Link

The project's repository and deployment/source repository for InsForge is:

https://github.com/urooj704/linkedin-automation.git
 
Live deployment (InsForge):

https://7e7enep6.insforge.site/

To add this repository as a remote and push your local project:

```bash
git remote add origin https://github.com/urooj704/linkedin-automation.git
git branch -M main
git push -u origin main
```

If the `origin` remote already exists, update it with:

```bash
git remote set-url origin https://github.com/urooj704/linkedin-automation.git
```

You can use this repository as the source for InsForge deployments or configure your InsForge project to pull from this GitHub repository.

---

## 🛡️ License

This project is proprietary. All rights reserved.
