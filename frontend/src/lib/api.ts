import { clearAuth, getToken } from "./auth-storage";
import {
  courseRelationFilter,
  getErrorMessage,
  unwrap,
  unwrapList,
} from "./strapi";
import type {
  AdminStats,
  AuthResponse,
  BlogPost,
  Course,
  Enrollment,
  Lesson,
  Quiz,
  QuizResult,
  User,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_STRAPI_URL ?? "http://localhost:1337";

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch {
    throw new ApiClientError(
      `Cannot reach API. Is Strapi running at ${BASE}?`,
      0,
    );
  }

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { message: text };
    }
  }

  if (!res.ok) {
    // Stale/expired JWT breaks even public-ish authenticated calls — drop it.
    if (res.status === 401 && auth) {
      clearAuth();
    }
    throw new ApiClientError(getErrorMessage(body, res.statusText), res.status);
  }

  return body as T;
}

// --- Auth ---

export async function login(identifier: string, password: string) {
  return request<AuthResponse>("/api/auth/local", {
    method: "POST",
    body: JSON.stringify({ identifier, password }),
  }, false);
}

export async function register(username: string, email: string, password: string) {
  return request<AuthResponse>("/api/auth/local/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  }, false);
}

/** Profile with role (register/login JWT payload omits role). */
export async function getMe() {
  return request<User>("/api/lms/me");
}

// --- Courses ---

export async function getCourses(params?: { mine?: boolean }) {
  const qs = params?.mine ? "filters[instructor][id][$eq]=me&" : "";
  // Public browse must not send a stale Bearer token.
  const raw = await request<unknown>(
    `/api/courses?${qs}populate=*`,
    {},
    Boolean(params?.mine),
  );
  return unwrapList<Course>(raw);
}

export async function getCourse(id: number | string) {
  const raw = await request<unknown>(`/api/courses/${id}?populate=*`, {}, false);
  return unwrap<Course>(raw);
}

export async function createCourse(data: Partial<Course>) {
  const raw = await request<unknown>("/api/courses", {
    method: "POST",
    body: JSON.stringify({ data }),
  });
  return unwrap<Course>(raw);
}

export async function updateCourse(id: number | string, data: Partial<Course>) {
  const raw = await request<unknown>(`/api/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify({ data }),
  });
  return unwrap<Course>(raw);
}

export async function deleteCourse(id: number | string) {
  await request(`/api/courses/${id}`, { method: "DELETE" });
}

export async function getCourseProgress(courseId: number | string) {
  const raw = await request<unknown>(`/api/courses/${courseId}/progress`);
  return unwrap<{ progress: number; progressPercent?: number; completedLessons?: number }>(raw);
}

// --- Lessons ---

export async function getLessons(courseId?: number | string) {
  const filter = courseId
    ? `${courseRelationFilter(courseId)}&sort=order:asc&`
    : "";
  const raw = await request<unknown>(`/api/lessons?${filter}populate=*`, {}, false);
  return unwrapList<Lesson>(raw);
}

export async function getLesson(id: number | string) {
  const raw = await request<unknown>(`/api/lessons/${id}?populate=*`);
  return unwrap<Lesson>(raw);
}

export async function createLesson(data: Partial<Lesson>) {
  const raw = await request<unknown>("/api/lessons", {
    method: "POST",
    body: JSON.stringify({ data }),
  });
  return unwrap<Lesson>(raw);
}

export async function updateLesson(id: number | string, data: Partial<Lesson>) {
  const raw = await request<unknown>(`/api/lessons/${id}`, {
    method: "PUT",
    body: JSON.stringify({ data }),
  });
  return unwrap<Lesson>(raw);
}

export async function deleteLesson(id: number | string) {
  await request(`/api/lessons/${id}`, { method: "DELETE" });
}

// --- Quizzes ---

export async function getQuizzes(courseId?: number | string) {
  const filter = courseId ? `${courseRelationFilter(courseId)}&` : "";
  const raw = await request<unknown>(`/api/quizzes?${filter}populate=*`, {}, false);
  return unwrapList<Quiz>(raw);
}

export async function getQuiz(id: number | string) {
  const raw = await request<unknown>(`/api/quizzes/${id}?populate=*`);
  return unwrap<Quiz>(raw);
}

export async function createQuiz(data: Partial<Quiz>) {
  const raw = await request<unknown>("/api/quizzes", {
    method: "POST",
    body: JSON.stringify({ data }),
  });
  return unwrap<Quiz>(raw);
}

export async function updateQuiz(id: number | string, data: Partial<Quiz>) {
  const raw = await request<unknown>(`/api/quizzes/${id}`, {
    method: "PUT",
    body: JSON.stringify({ data }),
  });
  return unwrap<Quiz>(raw);
}

export async function deleteQuiz(id: number | string) {
  await request(`/api/quizzes/${id}`, { method: "DELETE" });
}

export async function submitQuiz(quizId: number | string, answers: number[]) {
  const raw = await request<unknown>(`/api/quizzes/${quizId}/submit`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
  return unwrap<QuizResult>(raw);
}

// --- Enrollments ---

export async function enroll(courseId: number | string) {
  const raw = await request<unknown>("/api/enrollments/enroll", {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
  return unwrap<Enrollment>(raw);
}

export async function getMyEnrollments() {
  const raw = await request<unknown>("/api/enrollments/mine");
  return unwrapList<Enrollment>(raw);
}

// --- Lesson progress ---

export async function completeLesson(lessonId: number | string) {
  const raw = await request<unknown>("/api/lesson-progresses/complete", {
    method: "POST",
    body: JSON.stringify({ lessonId }),
  });
  return unwrap<{ success: boolean }>(raw);
}

// --- Blog ---

export async function getBlogPosts(publishedOnly = true) {
  const filter = publishedOnly
    ? "filters[publishedAt][$notNull]=true&sort=publishedAt:desc&"
    : "sort=updatedAt:desc&";
  const raw = await request<unknown>(`/api/blog-posts?${filter}populate=*`, {}, false);
  return unwrapList<BlogPost>(raw);
}

export async function getBlogPost(slugOrId: string) {
  const looksLikeDocumentId = /^[a-z0-9]{20,}$/i.test(slugOrId);
  const path = looksLikeDocumentId
    ? `/api/blog-posts/${slugOrId}?populate=*`
    : /^\d+$/.test(slugOrId)
      ? `/api/blog-posts?filters[id][$eq]=${slugOrId}&populate=*`
      : `/api/blog-posts?filters[slug][$eq]=${encodeURIComponent(slugOrId)}&populate=*`;
  const raw = await request<unknown>(path, {}, false);
  if (looksLikeDocumentId) return unwrap<BlogPost>(raw);
  return unwrapList<BlogPost>(raw)[0] ?? null;
}

export async function createBlogPost(data: Partial<BlogPost>) {
  const payload = {
    title: data.title,
    body: data.body ?? data.content,
    coverImageUrl: (data as { coverImageUrl?: string }).coverImageUrl,
    publishedAt: data.publishedAt,
  };
  const raw = await request<unknown>("/api/blog-posts", {
    method: "POST",
    body: JSON.stringify({ data: payload }),
  });
  return unwrap<BlogPost>(raw);
}

export async function updateBlogPost(id: number | string, data: Partial<BlogPost>) {
  const payload = {
    title: data.title,
    body: data.body ?? data.content,
    coverImageUrl: (data as { coverImageUrl?: string }).coverImageUrl,
    publishedAt: data.publishedAt,
  };
  const raw = await request<unknown>(`/api/blog-posts/${id}`, {
    method: "PUT",
    body: JSON.stringify({ data: payload }),
  });
  return unwrap<BlogPost>(raw);
}

export async function deleteBlogPost(id: number | string) {
  await request(`/api/blog-posts/${id}`, { method: "DELETE" });
}

// --- Admin ---

export async function getAdminStats() {
  const raw = await request<unknown>("/api/admin/stats");
  return unwrap<AdminStats>(raw);
}

export async function getUsers() {
  const raw = await request<unknown>("/api/users?populate=role");
  return unwrapList<User>(raw);
}

export async function updateUserRole(
  userId: number | string,
  role: { roleId?: number; roleName?: string },
) {
  const raw = await request<unknown>(`/api/admin/users/${userId}/role`, {
    method: "PUT",
    body: JSON.stringify(role),
  });
  return unwrap<User>(raw);
}
