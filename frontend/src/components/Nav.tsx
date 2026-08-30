"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Nav() {
  const { user, logout, isStudent, canAccessDashboard, isContentManager, isAdmin, loading } =
    useAuth();

  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-semibold text-blue-700 dark:text-blue-400">
          LMS
        </Link>
        <Link href="/courses" className="text-sm hover:underline">
          Courses
        </Link>
        <Link href="/blog" className="text-sm hover:underline">
          Blog
        </Link>

        {!loading && isStudent && (
          <Link href="/my-courses" className="text-sm hover:underline">
            My Courses
          </Link>
        )}

        {!loading && canAccessDashboard && (
          <Link href="/dashboard" className="text-sm hover:underline">
            Dashboard
          </Link>
        )}

        {!loading && isContentManager && (
          <Link href="/dashboard/blog" className="text-sm hover:underline">
            Manage Blog
          </Link>
        )}

        {!loading && isAdmin && (
          <Link href="/admin" className="text-sm hover:underline">
            Admin
          </Link>
        )}

        <div className="ml-auto flex items-center gap-3">
          {!loading && user ? (
            <>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {user.username} ({user.role?.name})
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded border px-3 py-1 text-sm hover:bg-gray-50 dark:hover:bg-gray-900"
              >
                Logout
              </button>
            </>
          ) : (
            !loading && (
              <>
                <Link href="/login" className="text-sm hover:underline">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                >
                  Register
                </Link>
              </>
            )
          )}
        </div>
      </nav>
    </header>
  );
}
