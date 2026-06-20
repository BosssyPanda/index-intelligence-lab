import Link from "next/link";
import { StatusBadge } from "@/components/design/status-badge";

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
      className="group flex min-h-48 flex-col justify-between gap-5 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-subtle)] transition duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-lift)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex flex-col gap-3">
        <StatusBadge tone={status.includes("Priority") ? "accent" : "neutral"}>
          {status}
        </StatusBadge>
        <h2 className="text-xl font-semibold tracking-normal">{title}</h2>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
      <span className="text-sm font-medium text-accent transition group-hover:text-[var(--accent-strong)]">
        Open section
      </span>
    </Link>
  );
}
