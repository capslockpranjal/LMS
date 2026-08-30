"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import BlogForm from "@/components/BlogForm";
import ErrorMessage from "@/components/ErrorMessage";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { BlogPost } from "@/lib/types";

function BlogDashboard() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPosts(await api.getBlogPosts(false));
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (data: {
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    publish: boolean;
  }) => {
    const payload = {
      title: data.title,
      slug: data.slug,
      content: data.content,
      excerpt: data.excerpt,
      publishedAt: data.publish ? new Date().toISOString() : null,
    };
    if (editing) {
      await api.updateBlogPost(editing.id, payload);
    } else {
      await api.createBlogPost(payload);
    }
    setShowForm(false);
    setEditing(null);
    await load();
  };

  const handleDelete = async (id: number | string) => {
    if (!confirm("Delete this post?")) return;
    try {
      await api.deleteBlogPost(id);
      await load();
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Blog management</h1>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          New post
        </button>
      </div>
      <ErrorMessage message={error} />
      {showForm && (
        <div className="rounded border bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <BlogForm
            initial={editing ?? undefined}
            submitLabel={editing ? "Update post" : "Create post"}
            onSubmit={handleSave}
          />
          <button
            type="button"
            onClick={() => {
              setShowForm(false);
              setEditing(null);
            }}
            className="mt-4 text-sm text-gray-600 hover:underline"
          >
            Cancel
          </button>
        </div>
      )}
      {loading && <p className="text-gray-500">Loading…</p>}
      <ul className="divide-y rounded border dark:border-gray-700">
        {posts.map((post) => (
          <li key={post.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <span className="font-medium">{post.title}</span>
              <span className="ml-2 text-xs text-gray-500">
                {post.publishedAt ? "Published" : "Draft"}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditing(post);
                  setShowForm(true);
                }}
                className="text-sm text-blue-600 hover:underline"
              >
                Edit
              </button>
              <Link
                href={`/blog/${post.slug || post.documentId || post.id}`}
                className="text-sm text-gray-600 hover:underline"
              >
                View
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(post.documentId || post.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
        {!loading && posts.length === 0 && !error && (
          <li className="px-4 py-3 text-sm text-gray-500">No posts yet.</li>
        )}
      </ul>
    </div>
  );
}

export default function DashboardBlogPage() {
  return (
    <AuthGuard roles={["Content Manager", "Admin"]}>
      <BlogDashboard />
    </AuthGuard>
  );
}
