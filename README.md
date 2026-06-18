# Fitness Tracker

A production-ready full-stack fitness tracking web application built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, Prisma, PostgreSQL, and JWT authentication.

## Features

- User registration and login with JWT authentication
- Profile management for age, height, weight, and fitness goal
- Workout logging with exercise name, sets, reps, weight, and date
- Custom workout templates with fully user-defined routines
- Nutrition tracking with calories, protein, carbs, and fats
- Daily bodyweight tracking with a weight graph and weekly average
- Progress photo gallery for front, side, and back photos with monthly comparison
- Body measurements for arms, chest, waist, shoulders, and thighs
- Personal record tracking with estimated one-rep-max history and new PR highlights
- AI-style weekly analysis for weight rate, protein consistency, workout consistency, and strength progression
- Dashboard cards for current weight, weekly average, workout streak, PRs, calorie progress, and protein progress
- Progress charts for body weight, calories, protein, workout volume, macros, and workouts by day
- Responsive mobile-first interface with dark mode
- REST API with Zod validation and centralized error handling
- PostgreSQL persistence through Prisma ORM
- Docker support for local and deployment environments

## Project Structure

```text
fitness-tracker/
  client/          React + TypeScript + Vite + Tailwind
  server/          Node.js + Express + TypeScript + Prisma
  docker-compose.yml
  .env.example
  README.md
```

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL 15+ or Docker

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment files:

```bash
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Start PostgreSQL locally or with Docker:

```bash
docker compose up db -d
```

4. Run Prisma migrations:

```bash
npm run prisma:migrate
```

Migrations are included in `server/prisma/migrations`, including the initial schema and the personal fitness journey additions.

5. Start both apps:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:4000/api`.

## Docker

```bash
cp .env.example .env
docker compose up --build
```

The Docker setup starts PostgreSQL, applies Prisma migrations, serves the API on port `4000`, and serves the built frontend on port `5173`.

## API Overview

Base URL: `/api`

- `POST /auth/register`
- `POST /auth/login`
- `GET /profile`
- `PUT /profile`
- `GET /workouts`
- `POST /workouts`
- `PUT /workouts/:id`
- `DELETE /workouts/:id`
- `GET /templates`
- `POST /templates`
- `PUT /templates/:id`
- `DELETE /templates/:id`
- `GET /nutrition`
- `POST /nutrition`
- `PUT /nutrition/:id`
- `DELETE /nutrition/:id`
- `GET /bodyweight`
- `POST /bodyweight`
- `PUT /bodyweight/:id`
- `DELETE /bodyweight/:id`
- `GET /measurements`
- `POST /measurements`
- `PUT /measurements/:id`
- `DELETE /measurements/:id`
- `GET /photos`
- `POST /photos`
- `PUT /photos/:id`
- `DELETE /photos/:id`
- `GET /records`
- `POST /records`
- `PUT /records/:id`
- `DELETE /records/:id`
- `GET /analysis/weekly`
- `GET /dashboard`
- `GET /progress`

Protected routes require:

```http
Authorization: Bearer <jwt>
```

## Deployment Notes

### Backend

Deploy the `server` package to Render, Railway, Fly.io, Heroku, AWS ECS, or any Node.js host.

Set these environment variables:

```bash
DATABASE_URL=postgresql://...
JWT_SECRET=your-production-secret
JWT_EXPIRES_IN=7d
PORT=4000
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
```

Build and start commands:

```bash
npm install
npm run prisma:generate --workspace server
npm run build --workspace server
npx prisma migrate deploy --schema server/prisma/schema.prisma
npm run start --workspace server
```

### Frontend

Deploy the `client` package to Vercel, Netlify, Cloudflare Pages, or any static host.

Set:

```bash
VITE_API_URL=https://your-api-domain.com/api
```

Build command:

```bash
npm install
npm run build --workspace client
```

Output directory:

```text
client/dist
```
