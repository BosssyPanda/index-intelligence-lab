type LimitationWarningProps = {
  title: string;
  body: string;
};

export function LimitationWarning({ title, body }: LimitationWarningProps) {
  return (
    <section className="rounded-lg border border-warning/40 bg-warning/10 p-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
        Limitation warning
      </p>
      <h2 className="mt-3 text-xl font-semibold text-foreground">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
    </section>
  );
}
