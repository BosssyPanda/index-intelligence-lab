import type { ResearchPostStatus } from "@/lib/research";
import { StatusBadge } from "@/components/design/status-badge";

type ResearchStatusBadgeProps = {
  status: ResearchPostStatus;
};

export function ResearchStatusBadge({ status }: ResearchStatusBadgeProps) {
  const label = status === "published" ? "Published" : "Draft";

  return <StatusBadge tone={status === "published" ? "accent" : "warning"}>{label}</StatusBadge>;
}
