import type { Role } from "@/lib/types";
import { allowedPages, type PageKey } from "@/lib/page-access";

export type IconName =
  | "plus" | "history" | "wrench" | "dashboard" | "table" | "report" | "check" | "audit"
  | "users" | "factory" | "box" | "link" | "settings";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  mobile?: boolean; // shown in the bottom bar
  page?: PageKey; // hidden when this page is switched off for the person
}

export function navFor(role: Role, pageAccess?: readonly string[] | null): NavItem[] {
  if (role === "operator") {
    return [
      { href: "/entry", label: "Log production", icon: "plus", mobile: true },
      { href: "/history", label: "My history", icon: "history", mobile: true },
      { href: "/my-corrections", label: "Corrections", icon: "wrench", mobile: true },
    ];
  }
  const staff: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard", mobile: true, page: "dashboard" },
    { href: "/records", label: "Records", icon: "table", mobile: true, page: "records" },
    { href: "/reports", label: "Reports", icon: "report", mobile: true, page: "reports" },
    { href: "/corrections", label: "Corrections", icon: "check", mobile: true, page: "corrections" },
    { href: "/entry", label: "Log production", icon: "plus", mobile: true, page: "entry" },
    { href: "/admin/assignments", label: "Assignments", icon: "link", mobile: true, page: "assignments" },
    { href: "/audit", label: "Audit log", icon: "audit", page: "audit" },
  ];
  if (role === "admin") {
    staff.push(
      { href: "/admin/users", label: "People", icon: "users" },
      { href: "/admin/machines", label: "Machines", icon: "factory" },
      { href: "/admin/components", label: "Components", icon: "box" },
      { href: "/admin/settings", label: "Shifts & settings", icon: "settings" },
    );
  }
  if (role === "admin") return staff;
  // Supervisors: only the pages the administrator switched on for them.
  const allowed = allowedPages(role, pageAccess);
  return staff.filter((i) => !i.page || allowed.includes(i.page));
}
