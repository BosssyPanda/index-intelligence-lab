import Link from "next/link";

type FeatureCardProps = {
  title: string;
  description: string;
  status: string;
  href: string;
};

export function FeatureCard({
  title,
  description,
  status,
  href,
}: FeatureCardProps) {
  return (
    <Link
      href={href}
      className="group flex min-h-48 flex-col justify-between gap-5 rounded-lg border border-border bg-surface p-5 transition hover:border-accent/50 hover:bg-surface-2"
    >
      <div className="flex flex-col gap-3">
        <span className="w-fit rounded-md border border-border px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          {status}
        </span>
        <h2 className="text-xl font-semibold tracking-normal">{title}</h2>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
      <span className="text-sm font-medium text-accent transition group-hover:text-foreground">
        Open section
      </span>
    </Link>
  );
}
