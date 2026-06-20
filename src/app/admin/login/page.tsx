import { ResearchPanel } from "@/components/design/research-panel";
import { WarningCallout } from "@/components/design/warning-callout";
import { MotionReveal } from "@/components/motion/motion-reveal";
import { getAdminAuthConfig, getPublicAdminSecretWarnings } from "@/lib/admin-auth";

type AdminLoginPageProps = {
  searchParams?: Promise<{
    error?: string;
    next?: string;
  }>;
};

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin login",
};

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const params = (await searchParams) ?? {};
  const authConfig = getAdminAuthConfig();
  const publicSecretWarnings = getPublicAdminSecretWarnings();
  const next =
    typeof params.next === "string" && params.next.startsWith("/admin")
      ? params.next
      : "/admin";

  return (
    <main className="min-h-[calc(100vh-5rem)] border-b border-border bg-surface/55 px-4 py-16 sm:px-6 lg:px-8">
      <MotionReveal className="mx-auto max-w-xl">
        <ResearchPanel tone="elevated">
          <p className="iil-eyebrow text-accent">Local admin</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-normal">
            Admin login
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Enter the local admin password to access V1 snapshot and status
            tools. Admin authentication uses server-only environment values.
          </p>

          {!authConfig.ok ? (
            <div className="mt-5">
              <WarningCallout
                eyebrow="Setup"
                title="Admin setup required"
                body={`${authConfig.message} Required variables: ADMIN_PASSWORD and ADMIN_SESSION_SECRET.`}
              />
            </div>
          ) : null}

          {publicSecretWarnings.length > 0 ? (
            <div className="mt-5 rounded border border-[var(--danger)] bg-[var(--danger-soft)] p-4 text-sm leading-6 text-[var(--danger)]">
              {publicSecretWarnings.join(" ")}
            </div>
          ) : null}

          {params.error === "invalid" ? (
            <div className="mt-5 rounded border border-[var(--danger)] bg-[var(--danger-soft)] p-4 text-sm leading-6 text-[var(--danger)]">
              Login failed. Check the local admin setup and try again.
            </div>
          ) : null}

          <form
            action="/api/admin/auth/login"
            method="post"
            className="mt-6 grid gap-4"
          >
            <input type="hidden" name="next" value={next} />
            <label className="grid gap-2 text-sm font-medium text-foreground">
              Admin password
              <input
                required
                type="password"
                name="password"
                autoComplete="current-password"
                className="border border-border bg-surface px-3 py-2 text-foreground outline-none transition focus:border-accent focus:shadow-[var(--focus-ring)]"
              />
            </label>
            <button
              type="submit"
              className="border border-accent bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Sign in
            </button>
          </form>
        </ResearchPanel>
      </MotionReveal>
    </main>
  );
}
