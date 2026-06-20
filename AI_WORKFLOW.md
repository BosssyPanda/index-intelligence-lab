# Index Intelligence Lab AI Workflow

## Purpose

This file explains how the nontechnical project owner should direct AI coding agents while keeping control of scope, quality, and compliance.

The owner gives boss-level commands. AI agents implement, review, autofix, test, and report.

## My Role as Project Owner/Boss

The project owner is responsible for:

- Setting the phase goal.
- Approving scope before large changes.
- Deciding whether a feature belongs in V1.
- Reviewing final outputs for admissions usefulness.
- Rejecting vague, overbroad, or off-thesis AI work.
- Ensuring only one AI tool edits files at a time.

The owner does not need to write code, but should require clear reports after every task.

## Codex Role

Codex is the default implementation, review, and autofix tool.

Use Codex for:

- Editing repository files.
- Implementing normal project tasks.
- Running tests and checks.
- Reviewing its own work for high and medium issues.
- Autofixing issues found during that review.
- Reporting changed files, tests, limitations, and next task.

Codex should complete ordinary tasks in one run: inspect, implement, review, autofix, verify, and report.

## Claude Code Role

Claude Code is reserved for major review gates or frontend/design-heavy builds.

Use Claude Code for:

- Major architecture reviews.
- Admissions-readiness review.
- Compliance-language review at important milestones.
- Design-heavy frontend critique.
- Second opinion before public release.

Claude Code should normally review or advise. It should not edit files at the same time as Codex.

## When Not to Use Claude

Do not use Claude Code for:

- Every small edit.
- Routine documentation cleanup.
- Ordinary bug fixes.
- Work Codex can implement and self-review in one pass.
- Editing files while Codex is also editing.

Using too many agents for small tasks creates confusion and inconsistent ownership.

## Rule Against Simultaneous Editing

Codex and Claude Code must never edit the same files at the same time.

Required sequence:

1. One agent edits.
2. That agent reports files changed and git status.
3. The owner reviews the result.
4. A second agent may review after editing stops.
5. Only one agent performs follow-up edits.

## Normal Implementation Workflow

Use this workflow for ordinary Codex tasks:

1. Read `AGENTS.md` and the relevant Phase 0 docs.
2. Inspect the current files before editing.
3. Implement the requested change.
4. Review the change as a skeptical finance professor, admissions reader, software project manager, and compliance reviewer when the task affects scope, finance language, data, formulas, or user-facing copy.
5. Autofix all high-severity and medium-severity issues.
6. Run tests or content checks.
7. Report in the required format.

## Normal Review/Autofix Workflow

For review tasks, Codex should:

- Identify high, medium, and low-severity issues.
- Fix high and medium issues in the same run unless the owner explicitly asks for review-only.
- Leave low-severity risks documented when they are not worth changing immediately.
- Avoid introducing unrelated features during autofix.
- Re-run relevant checks after autofix.

## Required Codex Report Format After Every Task

Codex must end every task with:

```text
Files changed:
- [file list]

Summary:
- [short summary]

Tests/checks run:
- [commands or "Not run" with reason]

Screenshots/browser verification:
- [paths, notes, or "Not applicable"]

Issues found during review:
- [high/medium issues, or "None"]

Auto-fixes made:
- [fixes, or "None"]

Remaining limitations:
- [low-severity risks or constraints]

Git status:
- [status summary]

Recommended next task:
- [one exact next task]
```

## Rule Against Vague AI Answers

Reject answers that say only:

- "Done."
- "Looks good."
- "I improved it."
- "Tests passed."
- "No issues."

Acceptable answers must name files, changes, checks, limitations, and next task.

## Boss-Level Command Template

```text
You are working on Index Intelligence Lab.

Read AGENTS.md first, then read the relevant Phase 0 docs.

Task: [specific task].

Hard rules:
- This is educational market-structure research, not stock picking.
- This is not investment advice.
- Do not make price predictions.
- Do not use recommendation language.
- Do not claim exact official index constituent or weight data unless explicitly provided and licensed.
- Label public ETF holdings only as proxy snapshots.
- Every data table must include source, source URL or citation label, snapshot date, import date, and limitation note.

Workflow:
- Inspect before editing.
- Implement.
- Review as finance professor, admissions reader, software project manager, and compliance reviewer.
- Autofix high and medium issues.
- Run tests or content checks.
- Report files changed, tests/checks, screenshots if UI changed, issues found, autofixes, limitations, git status, and exact next task.
```

