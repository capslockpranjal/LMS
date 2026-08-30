"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import ErrorMessage from "@/components/ErrorMessage";
import type { Lesson } from "@/lib/types";

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const lessonId = params.lessonId as string;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getLesson(lessonId)
      .then((l) => {
        setLesson(l);
        setCompleted(!!l.completed);
      })
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load lesson"),
      )
      .finally(() => setLoading(false));
  }, [lessonId]);

  const handleComplete = async () => {
    setSubmitting(true);
    setActionError(null);
    try {
      await api.completeLesson(lessonId);
      setCompleted(true);
    } catch (e) {
      setActionError(e instanceof ApiClientError ? e.message : "Could not mark complete");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href={`/courses/${courseId}`}
        className="text-sm text-blue-600 hover:underline"
      >
        ← Back to course
      </Link>
      <ErrorMessage message={error} />
      <ErrorMessage message={actionError} />
      {loading && <p className="text-gray-500">Loading…</p>}
      {lesson && (
        <>
          <h1 className="text-2xl font-bold">{lesson.title}</h1>
          <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap rounded border bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            {lesson.content || "No content for this lesson."}
          </div>
          {completed ? (
            <p className="text-green-600">Lesson marked complete.</p>
          ) : (
            <button
              type="button"
              onClick={handleComplete}
              disabled={submitting}
              className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Mark complete"}
            </button>
          )}
          <button
            type="button"
            onClick={() => router.push(`/courses/${courseId}`)}
            className="ml-3 rounded border px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-900"
          >
            Return to course
          </button>
        </>
      )}
    </div>
  );
}
