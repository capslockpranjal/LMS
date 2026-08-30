import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">Welcome to the LMS</h1>
        <p className="max-w-2xl text-gray-600 dark:text-gray-400">
          Browse courses, track your progress, take quizzes, and read the blog. Instructors and
          content managers can create courses from the dashboard.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/courses"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Browse Courses</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            View available courses and enroll as a student.
          </p>
        </Link>
        <Link
          href="/blog"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Blog</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Read published articles from the team.
          </p>
        </Link>
        <Link
          href="/my-courses"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">My Courses</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Students: see enrolled courses and progress.
          </p>
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Instructor Dashboard</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Manage courses, lessons, and quizzes.
          </p>
        </Link>
        <Link
          href="/login"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Login</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Sign in to access role-specific features.
          </p>
        </Link>
        <Link
          href="/register"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold">Register</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Create a student account.
          </p>
        </Link>
      </section>
    </div>
  );
}
