"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import ErrorMessage from "@/components/ErrorMessage";
import ProgressBar from "@/components/ProgressBar";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { Enrollment } from "@/lib/types";
import { entityRef } from "@/lib/strapi";

function MyCoursesContent() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMyEnrollments()
      .then(setEnrollments)
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load enrollments"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Courses</h1>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading…</p>}
      {!loading && enrollments.length === 0 && !error && (
        <p className="text-gray-500">
          You are not enrolled in any courses.{" "}
          <Link href="/courses" className="text-blue-600 hover:underline">
            Browse courses
          </Link>
        </p>
      )}
      <ul className="space-y-4">
        {enrollments.map((enrollment) => {
          const course = enrollment.course;
          const progress = enrollment.progress ?? 0;
          return (
            <li
              key={enrollment.id}
              className="rounded-lg border bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <Link
                href={`/courses/${entityRef(course)}`}
                className="text-lg font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                {course.title}
              </Link>
              <div className="mt-4">
                <ProgressBar progress={progress} label="Progress" />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function MyCoursesPage() {
  return (
    <AuthGuard roles={["Student"]}>
      <MyCoursesContent />
    </AuthGuard>
  );
}
