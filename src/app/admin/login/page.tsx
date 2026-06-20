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
    <main className="min-h-[calc(100vh-5rem)] border-b border-border bg-surface/40 px-4 py-16 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-xl rounded-lg border border-border bg-background p-6 shadow-sm">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Local admin
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-normal">
          Admin login
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Enter the local admin password to access V1 snapshot and status tools.
          Admin authentication uses server-only environment values.
        </p>

        {!authConfig.ok ? (
          <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
            <strong className="text-foreground">Admin setup required.</strong>{" "}
            {authConfig.message} Required variables: ADMIN_PASSWORD and
            ADMIN_SESSION_SECRET.
          </div>
        ) : null}

        {publicSecretWarnings.length > 0 ? (
          <div className="mt-5 rounded border border-[#f08a8a]/60 bg-[#3a1414]/40 p-4 text-sm leading-6 text-[#ffb3b3]">
            {publicSecretWarnings.join(" ")}
          </div>
        ) : null}

        {params.error === "invalid" ? (
          <div className="mt-5 rounded border border-[#f08a8a]/60 bg-[#3a1414]/40 p-4 text-sm leading-6 text-[#ffb3b3]">
            Login failed. Check the local admin setup and try again.
          </div>
        ) : null}

        <form action="/api/admin/auth/login" method="post" className="mt-6 grid gap-4">
          <input type="hidden" name="next" value={next} />
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Admin password
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
              className="rounded border border-border bg-surface px-3 py-2 text-foreground outline-none transition focus:border-accent"
            />
          </label>
          <button
            type="submit"
            className="rounded border border-accent bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Sign in
          </button>
        </form>
      </section>
    </main>
  );
}
