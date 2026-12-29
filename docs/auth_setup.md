# Authentication and application setup

The website is a React/TypeScript Vite application. Install with pnpm 10.34.6, run `pnpm dev`, and deploy the compiled `dist/` from `pnpm build`. Production builds require Playwright Chromium for public-page prerendering.

Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before building (see `.env.example` and `src/services/supabase.ts`). These are public client values; never put a service-role key in Vite variables or frontend code. The deployed public project defaults are also defined in that service. A project must be active for account operations to work.

In Supabase Auth configure the production site URL and allow `https://helicyn.com/auth-callback` (including query variants), plus the matching localhost callback for development. Recovery uses an explicit `type=recovery` callback query, and validated `next` destinations preserve the user's account page. Keep email confirmation and recovery templates compatible with the configured redirect URL. Callback processing waits for the SDK session; it does not use a timing delay.

Apply the repository's migrations in order to a project with the standard Supabase `auth.users`, `auth.uid()`, `anon`, and `authenticated` roles. The application tables are defined in `001_founding_partner_applications.sql` and `003_job_applications.sql`; the October 2026 migration protects review fields with column grants. Do not skip that migration: owner RLS alone does not prevent applicants from changing their own review status. Use the CLI migration history tools before pushing when older numbered scripts were previously applied manually.

Applications require sign-in and use owner RLS. Job answers are stored in the `answers` JSON object; applications have no university or geographic requirement. The legacy `is_berkeley_student` and `is_sf_based` columns are retained for historical records only and are not collected from new applicants. Location/time zone is optional in the `answers` JSON object. Apply `supabase/expand_career_roles.sql` in the SQL editor after the original migrations before accepting applications for the expanded role catalog. This removes the university and geographic requirements and expands the database role constraint without deleting applications or changing ownership policies. The Careers page also offers direct email applications when account or database services are unavailable. Applicant requests can insert and edit application inputs but cannot set review decisions, identifiers, ownership or timestamps. Administrative reviews require a trusted server/service-role workflow; no service-role credentials belong in the browser.

`Website checks` tests column privileges and owner isolation against disposable PostgreSQL. Live email deliverability, redirect configuration and real account flows must also be verified on an active hosted project; automated account regression tests mock the account service and send no emails.


## Public website and authenticated workspace

The new public homepage and pilot program intentionally describe the business opportunity, product purpose, and current prototype status without exposing the operator UI. Workspace, technical overview, research, report, release notes, and control plane require a verified (non-anonymous) Supabase user. The route gate checks the session with the Auth service before mounting lazy-loaded technical pages. The login flow preserves validated local return URLs including query strings and anchors. Email/password registration remains open to interested users; signup confirmation and password recovery must use the existing Supabase callback configuration.

The report HTML and PDF are no longer static public files. The build prepares HTML in `private-report/`, outside `dist`. Netlify bundles that directory into `technical-report` and validates a bearer token directly with Supabase Auth on every report or PDF request. Responses are private/no-store; old public PDF/HTML URLs redirect to the gated report. To test locally, run `pnpm build` then `node scripts/serve-dist.mjs` (the preview server mounts the same protected report endpoint). On Netlify, if overriding the project configuration, set matching URL/publishable key values for both build (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and Functions runtime (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`). Never use a secret key in either public config or this function.

Access gating separates the marketing experience from the product preview, not source-code confidentiality: the existing GitHub repository is public, and compiled browser-side simulator code can still be inspected. Do not place confidential partner or production data in static assets or browser-side simulation code; protect real data using backend authorization/RLS.

### Existing project recovery

Production points at the original Helicyn project (`beclmkfozwbbtftbyecs`). Reuse it to preserve existing accounts, application data and storage. If paused, resume it in its own Helicyn organization and confirm that its state is active before testing sign-up, confirmation, sign-in, reset, and partner application flows. Do not point the frontend at an unrelated project or apply migrations to that project. Verify the four migrations against live schema/history before applying anything missing. The current access restriction must be resolved by an owner or an authorized connection.

Public demo and investor inquiries use the existing founder contact address and do not depend on Supabase being online.
