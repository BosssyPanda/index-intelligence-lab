import Link from "next/link";
import { navItems } from "@/lib/demo-data";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/92 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="flex flex-col gap-1">
          <span className="text-base font-semibold tracking-normal">
            Index Intelligence Lab
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Market-structure research shell
          </span>
        </Link>
        <nav aria-label="Primary navigation" className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-2.5 py-1.5 text-sm text-muted transition hover:bg-surface hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
