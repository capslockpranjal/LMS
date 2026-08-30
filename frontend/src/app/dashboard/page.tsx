"use client";

import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import { useAuth } from "@/context/AuthContext";

function DashboardHome() {
  const { user, isContentManager, isAdmin } = useAuth();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Welcome, {user?.username}. Role: {user?.role?.name}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/courses"
          className="rounded-lg border bg-white p-5 hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Manage Courses</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Create and edit courses, lessons, and quizzes.
          </p>
        </Link>
        {(isContentManager || isAdmin) && (
          <Link
            href="/dashboard/blog"
            className="rounded-lg border bg-white p-5 hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
          >
            <h2 className="font-semibold">Manage Blog</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Create, edit, and publish blog posts.
            </p>
          </Link>
        )}
      </ul>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard roles={["Instructor", "Content Manager", "Admin"]}>
      <DashboardHome />
    </AuthGuard>
  );
}
