import Link from "next/link";
import type { RelatedTool } from "@/lib/research";

type RelatedToolLinksProps = {
  tools: RelatedTool[];
};

export function RelatedToolLinks({ tools }: RelatedToolLinksProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {tools.map((tool) => (
        <Link
          key={`${tool.href}-${tool.label}`}
          href={tool.href}
          className="rounded border border-border px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {tool.label}
        </Link>
      ))}
    </div>
  );
}
