import type { User } from "./types";

const JWT_KEY = "lms_jwt";
const USER_KEY = "lms_user";
const JWT_COOKIE = "lms_jwt";
const USER_COOKIE = "lms_user";

function isBrowser() {
  return typeof window !== "undefined";
}

function setCookie(name: string, value: string, days = 7) {
  if (!isBrowser()) return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; expires=${expires}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  if (!isBrowser()) return;
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

export function getToken(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(JWT_KEY);
}

export function getStoredUser(): User | null {
  if (!isBrowser()) return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function saveAuth(jwt: string, user: User) {
  if (!isBrowser()) return;
  localStorage.setItem(JWT_KEY, jwt);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  setCookie(JWT_COOKIE, jwt);
  setCookie(USER_COOKIE, JSON.stringify(user));
}

export function clearAuth() {
  if (!isBrowser()) return;
  localStorage.removeItem(JWT_KEY);
  localStorage.removeItem(USER_KEY);
  deleteCookie(JWT_COOKIE);
  deleteCookie(USER_COOKIE);
}

export function getRoleName(user: User | null | undefined): string {
  return user?.role?.name ?? "";
}

export function hasRole(
  user: User | null | undefined,
  roles: string[],
): boolean {
  const name = getRoleName(user);
  return roles.some((r) => r.toLowerCase() === name.toLowerCase());
}

export const ROLES = {
  student: ["Student"],
  instructor: ["Instructor", "Content Manager", "Admin"],
  contentManager: ["Content Manager", "Admin"],
  admin: ["Admin"],
  dashboard: ["Instructor", "Content Manager", "Admin"],
} as const;
