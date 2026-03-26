# TaskFlow — k6 Browser Testing Reference App

A full-stack Kanban task manager built with **Next.js 14**, **Prisma 5 + SQLite**, and **JWT auth**. Purpose-built as a realistic target application for **k6 browser module** performance and E2E testing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| Database | SQLite via Prisma 5 ORM |
| Auth | JWT (jsonwebtoken + bcryptjs) |

---

## Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Sign in form |
| `/register` | Create account |
| `/dashboard` | Stats overview + recent tasks |
| `/board` | Full Kanban board (To Do → In Progress → Done → Archived) |

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

> ⚠️ This project uses **Prisma 5**. Always use `npx prisma` (not a globally installed prisma)
> so the correct local version is picked up. Prisma 7 introduced breaking schema changes
> that are NOT compatible with this project.

### 2. Generate Prisma client & push schema
```bash
npx prisma generate
npx prisma db push
```

### 3. Seed demo data
```bash
node scripts/seed.js
```

### 4. Run the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo credentials:** `demo@taskflow.dev` / `demo1234`

---

## k6 Browser Scripts

| Script | What it Tests |
|---|---|
| `k6/scripts/01-landing-page.js` | Page load performance, LCP, CTA navigation |
| `k6/scripts/02-login-flow.js` | Auth success/failure, redirects, unauthenticated access |
| `k6/scripts/03-kanban-board.js` | Full session: login → dashboard → create task → move → logout |
| `k6/scripts/04-hybrid-load-test.js` | 50 API VUs + 2 browser VUs simultaneously |
| `k6/scripts/05-mobile-emulation.js` | iPhone 13, Pixel 5, iPad Air device profiles |
| `k6/scripts/06-registration-flow.js` | New user signup, validation, post-registration dashboard |

### Run a single script
```bash
k6 run k6/scripts/01-landing-page.js
```

### Run all scripts
```bash
chmod +x k6/run-all.sh && ./k6/run-all.sh
```

---

## data-testid Reference

| Selector | Element |
|---|---|
| `[data-testid="login-form"]` | Login form wrapper |
| `[data-testid="email-input"]` | Email field |
| `[data-testid="password-input"]` | Password field |
| `[data-testid="login-btn"]` | Submit login button |
| `[data-testid="register-form"]` | Register form |
| `[data-testid="register-btn"]` | Submit register button |
| `[data-testid="dashboard"]` | Dashboard root |
| `[data-testid="dashboard-title"]` | Greeting header |
| `[data-testid="stats-grid"]` | Stats cards container |
| `[data-testid="task-list"]` | Recent tasks list |
| `[data-testid="view-board-btn"]` | Link to board |
| `[data-testid="board-page"]` | Board root |
| `[data-testid="add-task-btn"]` | Open new task modal |
| `[data-testid="task-modal"]` | New task modal |
| `[data-testid="task-title-input"]` | Task title field |
| `[data-testid="create-task-btn"]` | Submit create task |
| `[data-testid="column-todo"]` | To Do column |
| `[data-testid="column-inprogress"]` | In Progress column |
| `[data-testid="column-done"]` | Done column |
| `[data-testid="column-archived"]` | Archived column |
| `[data-testid="logout-btn"]` | Sign out button |
