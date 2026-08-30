"use client";

import { useState } from "react";
import type { BlogPost } from "@/lib/types";

interface BlogFormProps {
  initial?: Partial<BlogPost>;
  onSubmit: (data: {
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    publish: boolean;
  }) => Promise<void>;
  submitLabel?: string;
}

export default function BlogForm({
  initial,
  onSubmit,
  submitLabel = "Save",
}: BlogFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [publish, setPublish] = useState(!!initial?.publishedAt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onSubmit({ title, slug, content, excerpt, publish });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="blog-title" className="mb-1 block text-sm font-medium">
          Title
        </label>
        <input
          id="blog-title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>
      <div>
        <label htmlFor="blog-slug" className="mb-1 block text-sm font-medium">
          Slug
        </label>
        <input
          id="blog-slug"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>
      <div>
        <label htmlFor="blog-excerpt" className="mb-1 block text-sm font-medium">
          Excerpt
        </label>
        <input
          id="blog-excerpt"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>
      <div>
        <label htmlFor="blog-content" className="mb-1 block text-sm font-medium">
          Content
        </label>
        <textarea
          id="blog-content"
          rows={8}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded border px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={publish}
          onChange={(e) => setPublish(e.target.checked)}
        />
        Publish immediately
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
