"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import CourseForm from "@/components/CourseForm";
import LessonManager, { QuizManager } from "@/components/LessonManager";
import ErrorMessage from "@/components/ErrorMessage";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { Course } from "@/lib/types";
import { entityRef } from "@/lib/strapi";

function EditCourse() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setCourse(await api.getCourse(id));
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load course");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!confirm("Delete this course?")) return;
    try {
      await api.deleteCourse(id);
      router.push("/dashboard/courses");
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/dashboard/courses" className="text-sm text-blue-600 hover:underline">
        ← Back to courses
      </Link>
      <h1 className="text-2xl font-bold">Edit course</h1>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading…</p>}
      {course && (
        <>
          <CourseForm
            initial={course}
            onSubmit={async (data) => {
              await api.updateCourse(id, data);
              await load();
            }}
          />
          <LessonManager courseId={entityRef(course) || course.id} />
          <QuizManager courseId={entityRef(course) || course.id} />
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm text-red-600 hover:underline"
          >
            Delete course
          </button>
        </>
      )}
    </div>
  );
}

export default function EditCoursePage() {
  return (
    <AuthGuard roles={["Instructor", "Content Manager", "Admin"]}>
      <EditCourse />
    </AuthGuard>
  );
}
