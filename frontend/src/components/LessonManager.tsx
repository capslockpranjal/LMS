"use client";

import { useCallback, useEffect, useState } from "react";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { Lesson, Quiz } from "@/lib/types";
import ErrorMessage from "./ErrorMessage";
import { entityRef } from "@/lib/strapi";

interface LessonManagerProps {
  courseId: number | string;
}

export default function LessonManager({ courseId }: LessonManagerProps) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLessons(await api.getLessons(courseId));
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load lessons");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createLesson({
        title,
        content,
        course: courseId as unknown as number,
        order: lessons.length + 1,
      });
      setTitle("");
      setContent("");
      await load();
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to create lesson");
    }
  };

  const handleDelete = async (lesson: Lesson) => {
    if (!confirm("Delete this lesson?")) return;
    try {
      await api.deleteLesson(entityRef(lesson) || lesson.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to delete");
    }
  };

  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-xl font-semibold">Lessons</h2>
      <ErrorMessage message={error} />
      {loading ? (
        <p className="text-sm text-gray-500">Loading lessons…</p>
      ) : (
        <ul className="divide-y rounded border dark:border-gray-700">
          {lessons.map((l) => (
            <li key={entityRef(l) || l.id} className="flex items-center justify-between px-4 py-3">
              <span>{l.title}</span>
              <button
                type="button"
                onClick={() => handleDelete(l)}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
          {lessons.length === 0 && (
            <li className="px-4 py-3 text-sm text-gray-500">No lessons yet.</li>
          )}
        </ul>
      )}
      <form onSubmit={handleCreate} className="space-y-3 rounded border p-4 dark:border-gray-700">
        <h3 className="font-medium">Add lesson</h3>
        <input
          placeholder="Title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
        <textarea
          placeholder="Content"
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
        <button type="submit" className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
          Add lesson
        </button>
      </form>
    </section>
  );
}

interface QuizManagerProps {
  courseId: number | string;
}

export function QuizManager({ courseId }: QuizManagerProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [title, setTitle] = useState("");
  const [questionsJson, setQuestionsJson] = useState(
    '[{"question":"Sample?","options":["A","B","C"]}]',
  );
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setQuizzes(await api.getQuizzes(courseId));
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load quizzes");
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const questions = JSON.parse(questionsJson) as Quiz["questions"];
      await api.createQuiz({ title, questions, course: courseId as unknown as number });
      setTitle("");
      await load();
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to create quiz");
    }
  };

  const handleDelete = async (quiz: Quiz) => {
    if (!confirm("Delete this quiz?")) return;
    try {
      await api.deleteQuiz(entityRef(quiz) || quiz.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to delete");
    }
  };

  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-xl font-semibold">Quizzes</h2>
      <ErrorMessage message={error} />
      <ul className="divide-y rounded border dark:border-gray-700">
        {quizzes.map((q) => (
          <li key={entityRef(q) || q.id} className="flex items-center justify-between px-4 py-3">
            <span>{q.title}</span>
            <button
              type="button"
              onClick={() => handleDelete(q)}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
        {quizzes.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">No quizzes yet.</li>
        )}
      </ul>
      <form onSubmit={handleCreate} className="space-y-3 rounded border p-4 dark:border-gray-700">
        <h3 className="font-medium">Add quiz</h3>
        <input
          placeholder="Title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
        <textarea
          placeholder='Questions JSON: [{"question":"...","options":["A","B"]}]'
          rows={4}
          value={questionsJson}
          onChange={(e) => setQuestionsJson(e.target.value)}
          className="w-full rounded border px-3 py-2 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
        />
        <button type="submit" className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
          Add quiz
        </button>
      </form>
    </section>
  );
}
