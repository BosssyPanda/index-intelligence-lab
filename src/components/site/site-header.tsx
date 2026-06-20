import Link from "next/link";
import { navItems } from "@/lib/demo-data";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/92 px-4 py-3 shadow-[0_1px_0_rgba(23,27,34,0.03)] backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Link
          href="/"
          className="group flex w-fit flex-col gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span className="text-base font-semibold tracking-normal text-foreground">
            Index Intelligence Lab
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted transition group-hover:text-accent">
            Market-structure research platform
          </span>
        </Link>
        <nav aria-label="Primary navigation" className="flex flex-wrap gap-1.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative px-2.5 py-1.5 text-sm text-muted transition duration-200 after:absolute after:inset-x-2 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform hover:bg-surface-2 hover:text-foreground hover:after:scale-x-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
