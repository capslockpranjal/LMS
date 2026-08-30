"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import ErrorMessage from "@/components/ErrorMessage";
import type { Quiz, QuizResult } from "@/lib/types";

export default function QuizPage() {
  const params = useParams();
  const courseId = params.id as string;
  const quizId = params.quizId as string;
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getQuiz(quizId)
      .then((q) => {
        setQuiz(q);
        setAnswers(new Array(q.questions?.length ?? 0).fill(-1));
        if (q.pastResult) setResult(q.pastResult);
      })
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load quiz"),
      )
      .finally(() => setLoading(false));
  }, [quizId]);

  const handleSelect = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (answers.some((a) => a < 0)) {
      setError("Please answer all questions.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.submitQuiz(quizId, answers);
      setResult(res);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Submit failed");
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
      {loading && <p className="text-gray-500">Loading…</p>}
      {quiz && (
        <>
          <h1 className="text-2xl font-bold">{quiz.title}</h1>

          {result && (
            <div className="rounded-lg border border-green-300 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950">
              <p className="font-semibold">
                Score: {result.score}/{result.total} ({result.percentage}%)
              </p>
              {result.submittedAt && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Submitted: {new Date(result.submittedAt).toLocaleString()}
                </p>
              )}
            </div>
          )}

          {!result && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {quiz.questions?.map((q, qi) => (
                <fieldset
                  key={qi}
                  className="rounded border bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
                >
                  <legend className="mb-3 font-medium">
                    {qi + 1}. {q.question}
                  </legend>
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className="flex cursor-pointer items-center gap-2">
                        <input
                          type="radio"
                          name={`q-${qi}`}
                          checked={answers[qi] === oi}
                          onChange={() => handleSelect(qi, oi)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              <button
                type="submit"
                disabled={submitting}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Submit quiz"}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
