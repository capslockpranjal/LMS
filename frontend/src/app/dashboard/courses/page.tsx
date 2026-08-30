"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import ErrorMessage from "@/components/ErrorMessage";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Course } from "@/lib/types";
import { entityRef } from "@/lib/strapi";

function CoursesList() {
  const { isInstructor, isContentManager, isAdmin } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = isInstructor && !isContentManager && !isAdmin
      ? () => api.getCourses({ mine: true })
      : () => api.getCourses();
    load()
      .then(setCourses)
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load courses"),
      )
      .finally(() => setLoading(false));
  }, [isInstructor, isContentManager, isAdmin]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Courses</h1>
        <Link
          href="/dashboard/courses/new"
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          New course
        </Link>
      </div>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading…</p>}
      <ul className="divide-y rounded border dark:border-gray-700">
        {courses.map((c) => (
          <li key={entityRef(c) || c.id} className="flex items-center justify-between px-4 py-3">
            <span>{c.title}</span>
            <Link
              href={`/dashboard/courses/${entityRef(c)}/edit`}
              className="text-sm text-blue-600 hover:underline"
            >
              Edit
            </Link>
          </li>
        ))}
        {!loading && courses.length === 0 && !error && (
          <li className="px-4 py-3 text-sm text-gray-500">No courses yet.</li>
        )}
      </ul>
    </div>
  );
}

export default function DashboardCoursesPage() {
  return (
    <AuthGuard roles={["Instructor", "Content Manager", "Admin"]}>
      <CoursesList />
    </AuthGuard>
  );
}
