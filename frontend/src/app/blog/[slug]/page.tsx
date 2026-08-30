"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { BlogPost } from "@/lib/types";
import ErrorMessage from "@/components/ErrorMessage";

export default function BlogPostPage() {
  const params = useParams();
  const slugOrId = params.slug as string;
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getBlogPost(slugOrId)
      .then((p) => {
        if (!p) setError("Post not found");
        else setPost(p);
      })
      .catch((e) =>
        setError(e instanceof ApiClientError ? e.message : "Failed to load post"),
      )
      .finally(() => setLoading(false));
  }, [slugOrId]);

  return (
    <article className="space-y-6">
      <Link href="/blog" className="text-sm text-blue-600 hover:underline">
        ← Back to blog
      </Link>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading…</p>}
      {post && (
        <>
          <h1 className="text-3xl font-bold">{post.title}</h1>
          <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
            {post.content || post.body}
          </div>
        </>
      )}
    </article>
  );
}
