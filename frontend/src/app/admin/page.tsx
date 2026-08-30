"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import ErrorMessage from "@/components/ErrorMessage";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { AdminStats } from "@/lib/types";

function AdminHome() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAdminStats()
      .then(setStats)
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load stats"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin</h1>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading stats…</p>}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500">Total courses</p>
            <p className="text-2xl font-bold">{stats.totalCourses}</p>
          </div>
          <div className="rounded-lg border bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500">Total enrollments</p>
            <p className="text-2xl font-bold">{stats.totalEnrollments}</p>
          </div>
          {stats.totalUsers != null && (
            <div className="rounded-lg border bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-sm text-gray-500">Total users</p>
              <p className="text-2xl font-bold">{stats.totalUsers}</p>
            </div>
          )}
        </div>
      )}
      {stats?.usersByRole && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Users by role</h2>
          <ul className="divide-y rounded border dark:border-gray-700">
            {Object.entries(stats.usersByRole).map(([role, count]) => (
              <li key={role} className="flex justify-between px-4 py-2">
                <span>{role}</span>
                <span className="font-medium">{count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/users"
          className="rounded-lg border bg-white p-5 hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Manage users</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            View users and change roles.
          </p>
        </Link>
        <Link
          href="/dashboard/courses"
          className="rounded-lg border bg-white p-5 hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Manage courses</h2>
        </Link>
        <Link
          href="/dashboard/blog"
          className="rounded-lg border bg-white p-5 hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Manage blog</h2>
        </Link>
      </ul>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard roles={["Admin"]}>
      <AdminHome />
    </AuthGuard>
  );
}
