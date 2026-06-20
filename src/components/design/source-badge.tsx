import { StatusBadge } from "@/components/design/status-badge";

type SourceBadgeProps = {
  children: React.ReactNode;
  proxy?: boolean;
  official?: boolean;
};

export function SourceBadge({ children, proxy, official }: SourceBadgeProps) {
  const tone = official ? "success" : proxy ? "warning" : "accent";

  return <StatusBadge tone={tone}>{children}</StatusBadge>;
}
