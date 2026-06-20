import { ResearchPanel } from "@/components/design/research-panel";

type MethodologyNoteProps = {
  title: string;
  body: string;
};

export function MethodologyNote({ title, body }: MethodologyNoteProps) {
  return (
    <ResearchPanel tone="elevated">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
        Methodology note
      </p>
      <h2 className="mt-3 text-xl font-semibold">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
    </ResearchPanel>
  );
}
