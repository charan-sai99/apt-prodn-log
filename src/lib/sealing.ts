/**
 * Sealing machines (code or name contains "SEALING") may only log components
 * whose name contains "SEALING". Other machines are unaffected.
 */
const hasSealing = (s: string | null | undefined) => (s ?? "").toLowerCase().includes("sealing");

export function isSealingMachine(m: { code?: string | null; name?: string | null } | null | undefined): boolean {
  return !!m && (hasSealing(m.code) || hasSealing(m.name));
}

export function isSealingComponent(c: { component_name?: string | null } | null | undefined): boolean {
  return !!c && hasSealing(c.component_name);
}

export const SEALING_RULE_MESSAGE = "Sealing machines can only log components with SEALING in the name.";
