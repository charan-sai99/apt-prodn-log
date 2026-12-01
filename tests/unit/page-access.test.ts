import { describe, expect, it } from "vitest";
import { allowedPages, canOpen, homePath, normalizePageAccess, PAGE_KEYS } from "@/lib/page-access";
import { navFor } from "@/components/nav-config";

describe("per-supervisor page access", () => {
  it("admins always get every page, whatever is stored", () => {
    expect(allowedPages("admin", ["corrections"])).toEqual([...PAGE_KEYS]);
    expect(homePath("admin", ["corrections"])).toBe("/dashboard");
  });

  it("supervisors with no setting (NULL) keep every page and start on Assignments", () => {
    expect(allowedPages("supervisor", null)).toEqual([...PAGE_KEYS]);
    expect(homePath("supervisor", null)).toBe("/admin/assignments");
  });

  it("restricted supervisors only get their pages", () => {
    const access = ["corrections", "assignments"];
    expect(canOpen("supervisor", access, "dashboard")).toBe(false);
    expect(canOpen("supervisor", access, "reports")).toBe(false);
    expect(canOpen("supervisor", access, "corrections")).toBe(true);
    expect(homePath("supervisor", access)).toBe("/admin/assignments");
    expect(navFor("supervisor", access).map((i) => i.href)).toEqual(["/corrections", "/admin/assignments"]);
  });

  it("falls back to the next allowed page when Assignments is off, or to /no-access", () => {
    expect(homePath("supervisor", ["records", "reports"])).toBe("/records");
    expect(homePath("supervisor", [])).toBe("/no-access");
  });

  it("ignores unknown page names from the database", () => {
    expect(allowedPages("supervisor", ["corrections", "settings", "users"])).toEqual(["corrections"]);
  });

  it("operators are unaffected", () => {
    expect(homePath("operator", ["dashboard"])).toBe("/entry");
    expect(navFor("operator", ["dashboard"]).map((i) => i.href)).toEqual(["/entry", "/history", "/my-corrections"]);
  });

  it("stores NULL when everything is ticked, so pages added later are on", () => {
    expect(normalizePageAccess([...PAGE_KEYS])).toBeNull();
    expect(normalizePageAccess(["assignments", "corrections"])).toEqual(["corrections", "assignments"]);
  });

  it("admins keep the admin pages in the menu", () => {
    expect(navFor("admin", ["corrections"]).map((i) => i.href)).toContain("/admin/users");
  });
});
