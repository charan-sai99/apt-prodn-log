import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Role } from "@/lib/types";
import { getSettings } from "@/lib/data";
import { canOpen, homePath, type PageKey } from "@/lib/page-access";

export interface SessionContext {
  userId: string;
  email: string | null;
  profile: Profile & { role: Role };
}

/**
 * Loads the signed-in user and their profile from the database. The role
 * always comes from public.profiles — never from the browser.
 * Returns null for signed-out users, inactive accounts and roles without
 * Production Log access (e.g. Stock Portal customers).
 */
export const getSession = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createClient();
  // getClaims() verifies the session token's signature locally (using the
  // project's cached public signing keys) instead of a round trip to Supabase
  // Auth on every page. Projects on legacy shared-secret keys fall back to a
  // server check automatically.
  const { data: claimsData, error } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (error || !userId) return null;

  const BASE = "id, display_name, employee_code, role, is_active, created_at";
  const first = await supabase
    .from("profiles")
    .select(`${BASE}, page_access`)
    .eq("id", userId)
    .maybeSingle<Profile>();
  let profile = first.data;
  // Before migration 0008 the page_access column doesn't exist: everyone keeps all pages.
  if (first.error && /page_access/.test(first.error.message)) {
    profile = (await supabase.from("profiles").select(BASE).eq("id", userId).maybeSingle<Profile>()).data;
  }

  if (!profile || !profile.is_active) return null;
  if (!["operator", "supervisor", "admin"].includes(profile.role)) return null;

  return {
    userId,
    email: typeof claimsData.claims.email === "string" ? claimsData.claims.email : null,
    profile: profile as Profile & { role: Role },
  };
});

export async function requireSession(): Promise<SessionContext> {
  const session = await getSession();
  if (!session) redirect("/login?reason=no-access");
  return session;
}

export async function requireRole(...roles: Role[]): Promise<SessionContext> {
  const session = await requireSession();
  if (!roles.includes(session.profile.role)) redirect("/?denied=1");
  return session;
}

export function homeFor(profile: Pick<Profile, "page_access"> & { role: Role }): string {
  return homePath(profile.role, profile.page_access);
}

/**
 * For staff pages, server actions and downloads: the signed-in supervisor/admin
 * must be allowed to open `page` (admins always are). Checked on the server from
 * the database row — the menu hiding a link is not the protection.
 */
export async function getStaffWithPage(...pages: PageKey[]): Promise<SessionContext | null> {
  const session = await getSession();
  if (!session || !isStaff(session.profile.role)) return null;
  const { role, page_access } = session.profile;
  return pages.some((p) => canOpen(role, page_access, p)) ? session : null;
}

/** Page guard: staff only, and only if this page is switched on for them. */
export async function requirePage(page: PageKey) {
  const session = await requireSession();
  if (!isStaff(session.profile.role)) redirect("/?denied=1");
  if (!canOpen(session.profile.role, session.profile.page_access, page)) redirect(`${homeFor(session.profile)}?denied=1`);
  return session;
}

/** Like pageContext("supervisor", "admin") plus the per-page check. */
export async function staffPageContext(page: PageKey) {
  const supabase = await createClient();
  const [session, settings] = await Promise.all([requirePage(page), getSettings(supabase)]);
  return { session, settings, supabase };
}

export const isStaff = (role: Role) => role === "supervisor" || role === "admin";

/**
 * Everything most pages need first, fetched in parallel: the signed-in user
 * (and role check) and the factory settings. Saves a full database round trip
 * per page compared with doing them one after the other.
 */
export async function pageContext(...roles: Role[]) {
  const supabase = await createClient();
  const [session, settings] = await Promise.all([
    roles.length ? requireRole(...roles) : requireSession(),
    getSettings(supabase),
  ]);
  return { session, settings, supabase };
}
