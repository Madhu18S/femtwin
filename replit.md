# FemTwin — Women's Health Digital Twin

## Overview

AI-powered women's health digital twin platform. pnpm workspace monorepo using TypeScript with a React/Vite frontend and Express 5 API backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite 7 + Tailwind CSS + Framer Motion
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Replit Auth (OpenID Connect PKCE) via `openid-client`
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **File uploads**: Multer
- **Build**: esbuild (for API), Vite (for frontend)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (port from $PORT or 8080)
│   └── femtwin/            # React+Vite frontend (FemTwin app)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── replit-auth-web/    # useAuth() hook for browser auth
├── scripts/                # Utility scripts
├── tsconfig.base.json
├── tsconfig.json           # Root TS project references
└── package.json
```

## FemTwin Features

- **Login page** — Replit Auth OIDC gating; all data stored per user account
- **Dashboard** — Overall health score, condition risk cards, organ status summary
- **Digital Twin** — Detailed anatomical SVG body model with glowing clickable organs (brain, thyroid, heart, lungs, liver, stomach, kidneys, adrenals, uterus, ovaries, cervix, blood/iron). Status colors: green=healthy, orange=warning, red=high_risk
- **Symptoms** — AI symptom analysis for PCOS, thyroid, iron deficiency, hormonal imbalance, postpartum depression
- **Postpartum** — Recovery tracking (thyroid stability, iron risk, hormonal balance, mental health)
- **Skin & Acne Map** — Interactive face+body zone map; tap zones to see hormonal/dietary/stress causes; detects hormonal acne patterns for teens
- **Lab Reports** — File upload (PDF/TXT/CSV/JPG/PNG); auto-extracts TSH, T3, T4, Hemoglobin, Ferritin, Estrogen, Progesterone, LH, FSH, Cortisol, Vitamin D, Glucose with normal range classification
- **Profile** — Age, height, weight, postpartum status, HPV/Pap history

## Auth Flow

- `GET /api/login` → OIDC redirect to Replit
- `GET /api/callback` → exchanges code, creates session in PostgreSQL `sessions` table
- `GET /api/auth/user` → returns current user or `{user: null}`
- `GET /api/logout` → clears session, redirects to OIDC logout
- `lib/replit-auth-web` → `useAuth()` hook; wraps all auth state for frontend

## DB Schema

- `users` — id, email, firstName, lastName, profileImageUrl
- `sessions` — id, userId, expiresAt
- `health_profiles` — sessionId (userId), age, height, weight, postpartum info, medical history
- `symptom_logs` — sessionId, symptoms[], risk scores, organStatuses[], recommendations[]

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` (composite: true). Root `tsconfig.json` lists all packages as project references. Always typecheck from root: `pnpm run typecheck`.

## Key Commands

- `pnpm --filter @workspace/api-spec run codegen` — regenerate client/zod from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push schema changes to PostgreSQL
- `pnpm --filter @workspace/api-server run dev` — run API server
- `pnpm --filter @workspace/femtwin run dev` — run frontend

## Design Aesthetic

Dark sci-fi medical aesthetic. Background: near-black (`#0a0f1e`). Accent: cyan/teal (`#4fc3f7`). Secondary: purple. Monospace fonts for labels. Glowing drop-shadow effects on key UI elements. Framer Motion animations throughout.
