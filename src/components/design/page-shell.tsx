import { cn } from "@/lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "flush";
};

export function PageShell({
  children,
  className,
  variant = "default",
}: PageShellProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
        variant === "default" && "py-10 sm:py-12",
        className,
      )}
    >
      {children}
    </div>
  );
}
