import type { Role } from "@/lib/types";

/**
 * Pages an administrator can switch on or off per supervisor.
 * Admins always get every page; operators have their own fixed pages.
 * Stored in profiles.page_access (NULL = all pages).
 */
export const PAGE_KEYS = ["dashboard", "entry", "records", "reports", "corrections", "audit", "assignments"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export const PAGES: Record<PageKey, { label: string; href: string }> = {
  dashboard: { label: "Dashboard", href: "/dashboard" },
  entry: { label: "Log production", href: "/entry" },
  records: { label: "Records", href: "/records" },
  reports: { label: "Reports", href: "/reports" },
  corrections: { label: "Corrections", href: "/corrections" },
  audit: { label: "Audit log", href: "/audit" },
  assignments: { label: "Assignments", href: "/admin/assignments" },
};

/** Where supervisors land after signing in, if they may open it. */
const SUPERVISOR_HOME_ORDER: PageKey[] = ["assignments", "dashboard", "corrections", "records", "entry", "reports", "audit"];

export function isPageKey(v: unknown): v is PageKey {
  return typeof v === "string" && (PAGE_KEYS as readonly string[]).includes(v);
}

/** The pages this person may open. `pageAccess` comes from the database, never the browser. */
export function allowedPages(role: Role, pageAccess: readonly string[] | null | undefined): PageKey[] {
  if (role === "admin") return [...PAGE_KEYS];
  if (role === "operator") return ["entry"];
  if (!pageAccess) return [...PAGE_KEYS];
  const set = new Set(pageAccess.filter(isPageKey));
  return PAGE_KEYS.filter((k) => set.has(k));
}

export function canOpen(role: Role, pageAccess: readonly string[] | null | undefined, page: PageKey): boolean {
  return allowedPages(role, pageAccess).includes(page);
}

/** First page after sign-in. A supervisor with no pages goes to /no-access. */
export function homePath(role: Role, pageAccess: readonly string[] | null | undefined): string {
  if (role === "operator") return "/entry";
  if (role === "admin") return "/dashboard";
  const allowed = allowedPages(role, pageAccess);
  const first = SUPERVISOR_HOME_ORDER.find((k) => allowed.includes(k));
  return first ? PAGES[first].href : "/no-access";
}

/** Store NULL when every page is ticked, so new pages added later are on by default. */
export function normalizePageAccess(keys: readonly string[]): PageKey[] | null {
  const picked = PAGE_KEYS.filter((k) => keys.includes(k));
  return picked.length === PAGE_KEYS.length ? null : picked;
}
