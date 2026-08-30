"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { BlogPost } from "@/lib/types";
import ErrorMessage from "@/components/ErrorMessage";
import { entityRef } from "@/lib/strapi";

export default function BlogListPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getBlogPosts(true)
      .then(setPosts)
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load blog"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Blog</h1>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading posts…</p>}
      {!loading && posts.length === 0 && !error && (
        <p className="text-gray-500">No published posts yet.</p>
      )}
      <ul className="space-y-4">
        {posts.map((post) => (
          <li
            key={entityRef(post) || post.id}
            className="rounded-lg border bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
          >
            <Link
              href={`/blog/${post.slug || entityRef(post)}`}
              className="text-lg font-semibold text-blue-700 hover:underline dark:text-blue-400"
            >
              {post.title}
            </Link>
            {post.excerpt && (
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{post.excerpt}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
