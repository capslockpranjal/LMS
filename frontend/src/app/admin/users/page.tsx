"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import ErrorMessage from "@/components/ErrorMessage";
import * as api from "@/lib/api";
import { ApiClientError } from "@/lib/api";
import type { User } from "@/lib/types";

const ROLES = ["Student", "Instructor", "Content Manager", "Admin"] as const;

function UsersAdmin() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await api.getUsers());
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRoleChange = async (userId: number, roleName: string) => {
    setUpdating(userId);
    setError(null);
    try {
      await api.updateUserRole(userId, { roleName });
      await load();
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to update role");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm text-blue-600 hover:underline">
        ← Admin home
      </Link>
      <h1 className="text-2xl font-bold">Users</h1>
      <ErrorMessage message={error} />
      {loading && <p className="text-gray-500">Loading…</p>}
      <div className="overflow-x-auto rounded border dark:border-gray-700">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 dark:bg-gray-900">
            <tr>
              <th className="px-4 py-2 text-left">Username</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Role</th>
              <th className="px-4 py-2 text-left">Change role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t dark:border-gray-800">
                <td className="px-4 py-2">{u.username}</td>
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2">{u.role?.name ?? "—"}</td>
                <td className="px-4 py-2">
                  <select
                    value={u.role?.name ?? ""}
                    disabled={updating === u.id}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="rounded border px-2 py-1 dark:border-gray-700 dark:bg-gray-900"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && users.length === 0 && !error && (
          <p className="px-4 py-3 text-gray-500">No users found.</p>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <AuthGuard roles={["Admin"]}>
      <UsersAdmin />
    </AuthGuard>
  );
}
