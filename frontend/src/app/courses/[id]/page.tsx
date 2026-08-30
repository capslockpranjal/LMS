"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ErrorMessage from "@/components/ErrorMessage";
import ProgressBar from "@/components/ProgressBar";
import type { Course, Lesson, Quiz } from "@/lib/types";
import { entityRef, sameEntity } from "@/lib/strapi";

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.id as string;
  const { isStudent, user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, ls, qs] = await Promise.all([
        api.getCourse(courseId),
        api.getLessons(courseId),
        api.getQuizzes(courseId),
      ]);
      setCourse(c);
      setLessons(ls);
      setQuizzes(qs);

      if (user) {
        try {
          const enrollments = await api.getMyEnrollments();
          const match = enrollments.some((e) => sameEntity(e.course, c));
          setEnrolled(match);
          if (match) {
            const prog = await api.getCourseProgress(courseId);
            setProgress(prog.progress ?? prog.progressPercent ?? 0);
          }
        } catch {
          // Not enrolled or not a student — ignore
        }
      }
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load course");
    } finally {
      setLoading(false);
    }
  }, [courseId, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleEnroll = async () => {
    setEnrolling(true);
    setActionError(null);
    try {
      await api.enroll(courseId);
      setEnrolled(true);
      const prog = await api.getCourseProgress(courseId);
      setProgress(prog.progress ?? 0);
    } catch (e) {
      setActionError(e instanceof ApiClientError ? e.message : "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/courses" className="text-sm text-blue-600 hover:underline">
        ← All courses
      </Link>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading…</p>}
      {course && (
        <>
          <header className="space-y-2">
            <h1 className="text-3xl font-bold">{course.title}</h1>
            {course.description && (
              <p className="text-gray-600 dark:text-gray-400">{course.description}</p>
            )}
          </header>

          {isStudent && !enrolled && (
            <div className="space-y-2">
              <ErrorMessage message={actionError} />
              <button
                type="button"
                onClick={handleEnroll}
                disabled={enrolling}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {enrolling ? "Enrolling…" : "Enroll in this course"}
              </button>
            </div>
          )}

          {enrolled && progress !== null && (
            <ProgressBar progress={progress} label="Your progress" />
          )}

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Lessons</h2>
            {lessons.length === 0 ? (
              <p className="text-sm text-gray-500">No lessons yet.</p>
            ) : (
              <ul className="divide-y rounded border dark:border-gray-700">
                {lessons.map((lesson) => (
                  <li key={entityRef(lesson) || lesson.id} className="flex items-center justify-between px-4 py-3">
                    <span>
                      {lesson.title}
                      {lesson.completed && (
                        <span className="ml-2 text-xs text-green-600">✓ Complete</span>
                      )}
                    </span>
                    {enrolled && isStudent ? (
                      <Link
                        href={`/courses/${courseId}/lessons/${entityRef(lesson)}`}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Open
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400">Enroll to access</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Quizzes</h2>
            {quizzes.length === 0 ? (
              <p className="text-sm text-gray-500">No quizzes yet.</p>
            ) : (
              <ul className="divide-y rounded border dark:border-gray-700">
                {quizzes.map((quiz) => (
                  <li key={entityRef(quiz) || quiz.id} className="flex items-center justify-between px-4 py-3">
                    <span>{quiz.title}</span>
                    {enrolled && isStudent ? (
                      <Link
                        href={`/courses/${courseId}/quiz/${entityRef(quiz)}`}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Take quiz
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400">Enroll to access</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
