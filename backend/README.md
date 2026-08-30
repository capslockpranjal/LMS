# LMS Backend (Strapi v5)

Strapi v5 LMS API with role-based access control, SQLite for local development, and custom enrollment/progress/quiz endpoints.

## Quick start

```bash
cd backend
cp .env.example .env
npm install
npm run develop
```

- **API**: http://localhost:1337/api
- **Admin panel**: http://localhost:1337/admin (create your Strapi admin on first launch)

Set `SEED_DEMO=true` in `.env` to auto-create demo users and sample course data on startup.

## Environment variables

| Variable | Description |
|----------|-------------|
| `HOST` | Bind host (default `0.0.0.0`) |
| `PORT` | API port (default `1337`) |
| `APP_KEYS` | Comma-separated app keys |
| `API_TOKEN_SALT` | API token salt |
| `ADMIN_JWT_SECRET` | Admin JWT secret |
| `JWT_SECRET` | Users-permissions JWT secret |
| `TRANSFER_TOKEN_SALT` | Transfer token salt |
| `ENCRYPTION_KEY` | Encryption key (Strapi v5) |
| `FRONTEND_URL` | Frontend origin for CORS (default `http://localhost:3000`) |
| `SEED_DEMO` | `true` to seed demo users + sample course |

Generate secrets for production:

```bash
openssl rand -base64 32
```

## Roles (Users & Permissions)

Bootstrap (`src/bootstrap/lms.ts`) creates these **custom roles** on every startup:

| Role | Purpose |
|------|---------|
| **Admin** | Manage users/roles, full CRUD, view all stats |
| **Content Manager** | CRUD courses/lessons/quizzes; blog CRUD (own posts enforced in controller) |
| **Instructor** | CRUD only on courses where `instructor === user.id` |
| **Student** | Enroll, complete lessons, submit quizzes, view own progress |

**Default role on register**: `Student` — bootstrap renames Strapi's built-in `Authenticated` role to `Student` and sets `default_role: "authenticated"` (Strapi v5 resolves by role type).

### Creating an Admin user

**Option A — Demo seed** (`SEED_DEMO=true`):

| Email | Password | Role |
|-------|----------|------|
| admin@lms.local | Admin123! | Admin |
| cm@lms.local | Cm123456! | Content Manager |
| instructor@lms.local | Instructor123! | Instructor |
| student@lms.local | Student123! | Student |

**Option B — Register + promote**: Register via `POST /api/auth/local/register`, then as an existing Admin call `PUT /api/admin/users/:id/role` with `{ "role": "Admin" }`.

**Option C — Strapi admin panel**: Use `/admin` for CMS admin (separate from LMS `Admin` role).

## Content types

| API | Endpoint prefix |
|-----|-----------------|
| course | `/api/courses` |
| lesson | `/api/lessons` |
| quiz | `/api/quizzes` |
| enrollment | `/api/enrollments` |
| lesson-progress | `/api/lesson-progresses` |
| quiz-attempt | `/api/quiz-attempts` |
| blog-post | `/api/blog-posts` |

## Custom API routes

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `POST` | `/api/enrollments/enroll` | Student | Body: `{ "courseId": 1 }` |
| `GET` | `/api/enrollments/mine` | Student | List own enrollments with course |
| `POST` | `/api/lesson-progresses/complete` | Student (enrolled) | Body: `{ "lessonId": 1 }` |
| `GET` | `/api/courses/:id/progress` | Student (own) / Instructor (own courses) / Admin+CM (all) | Progress % |
| `POST` | `/api/quizzes/:id/submit` | Student (enrolled) | Body: `{ "answers": [0, 1] }` — server grades |
| `GET` | `/api/admin/stats` | Admin | User counts by role, course/enrollment totals |
| `PUT` | `/api/admin/users/:id/role` | Admin | Body: `{ "role": "Instructor" }` |

## Auth

```bash
# Register (defaults to Student role)
curl -X POST http://localhost:1337/api/auth/local/register \
  -H "Content-Type: application/json" \
  -d '{"username":"jane","email":"jane@example.com","password":"Secret123!"}'

# Login
curl -X POST http://localhost:1337/api/auth/local \
  -H "Content-Type: application/json" \
  -d '{"identifier":"student@lms.local","password":"Student123!"}'
```

Use `Authorization: Bearer <jwt>` for authenticated routes.

## Strapi v5 notes

- REST URLs use `documentId` (e.g. `/api/quizzes/abc123`) — numeric `id` still works for some custom routes.
- Quiz `GET` for Students strips `correctIndex` from questions.
- Draft/publish enabled on `course` and `blog-post`; public `find` returns published entries only.

## RBAC notes

- Unauthorized actions return **403** from controllers (not UI-only).
- Quiz `GET` responses for Students strip `correctIndex` from questions.
- Quiz grading happens server-side in `POST /api/quizzes/:id/submit`.
- Blog updates/deletes by Content Manager are limited to posts they authored; Admin can manage all.
- Enrollment uniqueness (one per student+course) enforced in enroll controller.

## Scripts

```bash
npm run develop   # dev with hot reload
npm run build     # production build
npm run start     # run production build
```

## Deploy (Railway)

1. Set all env vars from `.env.example` with production secrets.
2. Switch `config/database.ts` to PostgreSQL when ready (SQLite is local-only).
3. Run `npm run build && npm run start`.

## CORS

Allows `http://localhost:3000` and `FRONTEND_URL`.
