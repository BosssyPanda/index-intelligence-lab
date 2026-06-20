import { WarningCallout } from "@/components/design/warning-callout";

type LimitationWarningProps = {
  title: string;
  body: string;
};

export function LimitationWarning({ title, body }: LimitationWarningProps) {
  return <WarningCallout eyebrow="Limitation warning" title={title} body={body} />;
}
