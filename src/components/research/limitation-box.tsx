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
  const toneClass =
    tone === "warning"
      ? "border-warning/40 bg-warning/10"
      : "border-border bg-surface";

  return (
    <section className={`rounded-lg border p-5 ${toneClass}`}>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
        Limitation
      </p>
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
    </section>
  );
}
