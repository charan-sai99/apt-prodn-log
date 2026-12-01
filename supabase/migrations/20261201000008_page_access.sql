-- 0008 · Per-supervisor page access
--
-- Lets the administrator choose which pages each supervisor can open.
-- Additive and safe to run more than once:
--   * adds ONE nullable column to profiles; existing rows stay NULL,
--     and NULL means "all pages" — so nobody loses access by running this.
--   * the check only allows known page names.
-- Admins always see every page and operators are unaffected (enforced in the app).
-- Only admins can change it: profiles UPDATE is already limited to admins by RLS.

alter table public.profiles
  add column if not exists page_access text[];

alter table public.profiles
  drop constraint if exists profiles_page_access_valid;

alter table public.profiles
  add constraint profiles_page_access_valid check (
    page_access is null
    or (
      cardinality(page_access) between 1 and 7
      and page_access <@ array['dashboard', 'entry', 'records', 'reports', 'corrections', 'audit', 'assignments']::text[]
    )
  );

comment on column public.profiles.page_access is
  'Pages a supervisor may open (dashboard, entry, records, reports, corrections, audit, assignments). NULL = all pages. Ignored for admins and operators.';
