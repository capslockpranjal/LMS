"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { Course } from "@/lib/types";
import ErrorMessage from "@/components/ErrorMessage";
import { entityRef } from "@/lib/strapi";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getCourses()
      .then(setCourses)
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load courses"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Courses</h1>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading courses…</p>}
      {!loading && courses.length === 0 && !error && (
        <p className="text-gray-500">No courses available yet.</p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {courses.map((course) => (
          <li
            key={entityRef(course) || course.id}
            className="rounded-lg border bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
          >
            <Link
              href={`/courses/${entityRef(course)}`}
              className="text-lg font-semibold text-blue-700 hover:underline dark:text-blue-400"
            >
              {course.title}
            </Link>
            {course.description && (
              <p className="mt-2 line-clamp-3 text-sm text-gray-600 dark:text-gray-400">
                {course.description}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
