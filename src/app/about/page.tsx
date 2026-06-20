import { LimitationWarning } from "@/components/research/limitation-warning";
import { MethodologyNote } from "@/components/research/methodology-note";
import { PageHeader } from "@/components/research/page-header";

export const metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="About the project"
        title="Admissions-ready explanation of Index Intelligence Lab"
        description="A portfolio project showing research direction, quantitative model design, data discipline, editorial judgment, and responsible AI-assisted implementation."
      />
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <MethodologyNote
          title="Project thesis"
          body="Index Intelligence Lab studies how index construction rules affect passive flows, concentration risk, inclusion scenarios, and hidden structural risks in U.S. equity markets."
        />
        <MethodologyNote
          title="Project owner role"
          body="The project owner acts as the research director: choosing the market-structure question, setting the V1 feature priority, approving sources, and deciding what claims the site is allowed to make."
        />
        <MethodologyNote
          title="AI-assisted implementation disclosure"
          body="AI coding agents assist with coding, draft structure, tests, and review passes. The owner remains responsible for research intent, source judgment, model boundaries, and final editorial approval."
        />
        <MethodologyNote
          title="What I personally direct"
          body="Research question, model design, source selection, feature priority, compliance boundaries, admissions narrative, and final approval of public-facing language."
        />
        <MethodologyNote
          title="What AI assists with"
          body="Implementation details, component structure, test setup, copy drafts, accessibility checks, and review/autofix loops under the governance rules in this repository."
        />
        <LimitationWarning
          title="Current limitation"
          body="V1 is a local-first educational research platform with Prisma-backed metadata, manual proxy snapshot imports, tested model formulas, a research archive, and basic local admin protection. It is not a deployed multi-user system, does not fetch live data, and does not claim official licensed index holdings."
        />
      </div>
    </div>
  );
}
