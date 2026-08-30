# LMS Frontend

Next.js (App Router) + TypeScript frontend for the Learning Management System. Talks to a Strapi backend via REST.

## Quick start

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app runs even when Strapi is down — pages load and API errors are shown inline.

## Environment variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_STRAPI_URL` | Strapi base URL | `http://localhost:1337` |

## Features

### Public
- Landing page with navigation
- Register / Login (JWT stored in localStorage + cookies for middleware)
- Browse published blog posts
- Browse courses (view details; enroll requires login)

### Student
- My Courses — enrolled courses with progress %
- Course detail — enroll, lessons list, quizzes
- Lesson view — read content, mark complete
- Quiz — MCQ with radio options, submit, immediate score; view past result

### Instructor / Content Manager
- Dashboard home
- Course CRUD (CM: all courses; Instructor: own)
- Manage lessons and quizzes under each course
- Content Manager + Admin: blog CRUD with draft/publish

### Admin
- Stats dashboard (users by role, courses, enrollments)
- User list with role changes
- Full course/blog management via dashboard links

## Routes

| Route | Access |
|-------|--------|
| `/` | Public |
| `/login`, `/register` | Public |
| `/blog`, `/blog/[slug]` | Public |
| `/courses`, `/courses/[id]` | Public (enroll/lessons need auth) |
| `/my-courses` | Student |
| `/courses/[id]/lessons/[lessonId]` | Student (enrolled) |
| `/courses/[id]/quiz/[quizId]` | Student (enrolled) |
| `/dashboard` | Instructor, Content Manager, Admin |
| `/dashboard/courses`, `/new`, `/[id]/edit` | Instructor+ |
| `/dashboard/blog` | Content Manager, Admin |
| `/admin`, `/admin/users` | Admin |

## API layer

All calls go through `src/lib/api.ts` against the Strapi contract:

- Auth: `/api/auth/local`, `/api/auth/local/register`
- Courses, lessons, quizzes: Strapi REST
- Custom: enrollments, lesson progress, quiz submit, admin stats/roles

Responses are normalized in `src/lib/strapi.ts` for Strapi v4/v5 `{ data, meta }` shapes.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Deploy

Set `NEXT_PUBLIC_STRAPI_URL` to your production Strapi URL on Vercel, then deploy the `frontend` directory.
