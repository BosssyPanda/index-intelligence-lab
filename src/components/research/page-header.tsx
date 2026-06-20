import { MotionReveal } from "@/components/motion/motion-reveal";

type PageHeaderProps = {
  title: string;
  eyebrow: string;
  description: string;
};

export function PageHeader({ title, eyebrow, description }: PageHeaderProps) {
  return (
    <section className="border-b border-border bg-surface/65 px-4 py-12 sm:px-6 lg:px-8">
      <MotionReveal className="mx-auto flex max-w-7xl flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </p>
        <h1 className="max-w-4xl text-4xl font-semibold tracking-normal text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-3xl text-base leading-7 text-muted sm:text-lg">
          {description}
        </p>
      </MotionReveal>
    </section>
  );
}
