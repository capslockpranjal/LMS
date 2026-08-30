import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "LMS — Learning Management System",
  description: "Courses, lessons, quizzes, and blog",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        <AuthProvider>
          <Nav />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
