"use client";

import { useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import CourseForm from "@/components/CourseForm";
import * as api from "@/lib/api";
import { entityRef } from "@/lib/strapi";

function NewCourse() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New course</h1>
      <CourseForm
        submitLabel="Create course"
        onSubmit={async (data) => {
          const course = await api.createCourse(data);
          router.push(`/dashboard/courses/${entityRef(course)}/edit`);
        }}
      />
    </div>
  );
}

export default function NewCoursePage() {
  return (
    <AuthGuard roles={["Instructor", "Content Manager", "Admin"]}>
      <NewCourse />
    </AuthGuard>
  );
}
