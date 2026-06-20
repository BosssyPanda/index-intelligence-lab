import { ResearchPanel } from "@/components/design/research-panel";

type LimitationBoxProps = {
  title: string;
  body: string;
  tone?: "warning" | "neutral";
};

export function LimitationBox({
  title,
  body,
  tone = "neutral",
}: LimitationBoxProps) {
  return (
    <ResearchPanel tone={tone === "warning" ? "warning" : "elevated"}>
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
        Limitation
      </p>
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
    </ResearchPanel>
  );
}
