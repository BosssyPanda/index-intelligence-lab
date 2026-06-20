# AGENTS.md

## Project Identity

This repository is Index Intelligence Lab, a public educational market-structure research platform.

Full project title:

Index Intelligence Lab: How S&P 500, Nasdaq-100, Dow, and Russell index rules shape capital flows, stock prices, and hidden market risk.

The project studies how index construction rules affect passive flows, concentration risk, index-inclusion scenarios, and hidden risks in U.S. equity markets.

This is not stock picking. This is not investment advice. This is not a generic stock dashboard.

When the title mentions "stock prices," interpret that as historical or hypothetical market-structure pressure, not permission to make price predictions. When the title mentions "hidden market risk," interpret that as under-discussed structural risk, not secret or nonpublic information.

Before changing files, agents must read:

1. `PROJECT_SPEC.md`
2. `DATA_POLICY.md`
3. `MODEL_FORMULAS.md`
4. `AI_WORKFLOW.md`
5. `COMPLIANCE_DISCLAIMER.md`
6. `ROADMAP.md`
7. `AGENTS.md`

## Project mission

This repository is a website or frontend web app. The goal is to create a premium, modern, responsive, accessible, animated, production-quality web experience while preserving the Index Intelligence Lab thesis: educational market-structure research about index rules, passive flows, concentration risk, scenario analysis, and data limitations.

Do not treat the project as a game unless explicitly requested.

The website should feel visually intentional, smooth, fast, and polished without becoming a trading app, stock-picking product, or generic stock dashboard.

## Automatic frontend skill routing

For all frontend website work, automatically use the `frontend-website-polisher` skill.

The user should not need to manually say:

- "use the frontend-website-polisher skill"
- "use the frontend skill"
- "activate the skill"

Treat the skill as automatically required when the task involves:

- Website frontend
- UI design
- UX design
- Responsive layout
- Mobile layout
- Landing pages
- Marketing pages
- SaaS UI
- Dashboards
- Product pages
- Portfolios
- Forms
- Navigation
- Visual polish
- Animation
- Motion
- Micro-interactions
- Hover/focus/press states
- Page transitions
- Scroll effects
- Figma implementation
- Accessibility
- Performance
- Browser QA
- Chrome DevTools
- Playwright
- Lighthouse
- Making the site look modern
- Making the site look premium
- Making the frontend less boring
- Reviewing or fixing frontend design

Natural-language examples that must route through the skill:

- "make the website better"
- "improve the frontend"
- "add animation"
- "add motion"
- "make this look professional"
- "make it premium"
- "make it modern"
- "fix the landing page"
- "polish the dashboard"
- "review the UI"
- "make it responsive"
- "improve the hero"
- "fix the design"
- "make it beautiful"
- "make it less boring"

When a task matches these categories, follow the full `frontend-website-polisher` workflow even if the user does not mention the skill.

Only skip the skill when the task is clearly:

- Backend-only
- Database-only
- API-only
- Infrastructure-only
- CLI-only
- Documentation-only with no frontend impact
- Test-only with no frontend impact
- Explicitly game-design work instead of website/frontend work

If a task has both frontend and backend parts, use the frontend skill for the frontend/UI portion and normal repository guidance for the backend portion.

## Frontend quality bar

Never ship:

- A generic starter-template-looking website
- A static mockup that does not work
- A page with broken mobile layout
- A page with no visible interaction feedback
- A page with unclear primary CTA
- A page with random animation that hurts clarity
- A build with known runtime errors
- Placeholder UI unless explicitly requested
- Inaccessible controls
- Text that is too small or low contrast
- Animation that ignores reduced-motion preferences

Always aim for:

- Clear visual hierarchy
- Strong responsive layout
- Polished typography
- Consistent spacing
- Consistent components
- Purposeful animation
- Smooth micro-interactions
- Accessible semantics
- Fast loading
- Browser-tested user flow
- Clean code

## Animation and motion standards

Motion must communicate meaning, state, hierarchy, or delight.

Use animation for:

- Hover/press feedback
- CTA emphasis
- Menu open/close
- Dialog enter/exit
- Toast enter/exit
- Tab transitions
- Accordion expand/collapse
- Card hover/reveal
- Hero entrance
- Step transitions
- Form validation
- Loading states
- Scroll-linked storytelling where appropriate
- Section reveals where appropriate

Avoid:

- Random bouncing
- Slow decorative animation
- Infinite motion near body text
- Overuse of blur/glow
- Scroll hijacking
- Animation that causes layout shift
- Animation that makes controls harder to use
- Adding GSAP or 3D libraries for tiny effects CSS can handle

Respect reduced-motion preferences.

## Browser testing expectations

When browser tooling is available:

Use Chrome DevTools MCP for:

- Console errors
- Layout inspection
- Responsive behavior
- Animation/performance checks
- Lighthouse audits
- Performance traces when relevant
- Network and asset inspection when relevant

Use Playwright MCP for:

- Main navigation path
- Primary CTA path
- Forms
- Menus
- Modals
- Tabs
- Accordions
- Mobile/narrow viewport flows
- Keyboard navigation
- Screenshots for visual verification

Use Figma MCP when a Figma design exists for:

- Design context
- Variables/tokens
- Components
- Layout data
- Selected frames
- Code Connect alignment

## Required checks before completion

Before final response, run the relevant available commands.

Discover commands from:

- `package.json`
- `README`
- Existing CI config
- Existing test setup

Common examples, only if they exist:

- `npm run build`
- `npm run test`
- `npm run lint`
- `npm run typecheck`
- `npm run dev`
- `npm run preview`
- `npm run storybook`
- `npm run test:e2e`

Do not invent scripts that are not present.

## Rules for Future Codex Agents

Codex is the default implementation, review, and autofix tool.

For ordinary tasks, Codex must complete this full loop in one response:

1. Inspect relevant files.
2. Implement the requested change.
3. Review the change.
4. Autofix high-severity and medium-severity issues.
5. Run tests or content checks.
6. Report files changed, checks run, limitations, git status, and exact next task.

Do not stop after implementation when review, autofix, or test reporting is still needed.

## Coding Standards

When application code is added later:

- Keep files focused and readable.
- Prefer clear names over clever abstractions.
- Use typed data structures where the chosen stack supports them.
- Keep formulas pure and testable.
- Separate data parsing, formula calculation, and UI display.
- Do not hard-code claims that depend on a data source.
- Do not hide data limitations in code comments only; surface them in the UI.
- Avoid unrelated refactors during focused tasks.
- Do not install packages or create app scaffolding unless the task explicitly asks for it.

## Finance-Language Restrictions

Never use language that tells a user what action to take on a security.

Banned language includes:

- "buy"
- "sell"
- "hold"
- "strong buy"
- "strong sell"
- "price target"
- "expected upside"
- "trade idea"
- "signal"
- "best stock"
- "undervalued"
- "overvalued"
- "guaranteed impact"

Required framing:

- Educational market-structure research.
- Scenario analysis.
- Proxy snapshot.
- Methodology-based estimate.
- Concentration measure.
- Sensitivity analysis.
- Limitation note.
- Model uncertainty.

## Data-Source Restrictions

Do not claim exact official index constituent or weight data unless the project owner explicitly provides the data and license status.

Allowed source categories:

- Official methodology documents.
- ETF holdings proxy snapshots.
- SEC EDGAR data.
- Market price/volume data.
- Manual CSV imports.

Every data table must include:

- Source.
- Source URL or citation label.
- Snapshot date.
- Import date.
- Limitation note.

ETF holdings must be labeled as proxy snapshots and must not be labeled as official index data.

Missing or stale data must be visibly labeled. Do not silently treat stale, incomplete, or proxy data as current official data.

## UI and Design Rules

The website should feel like an institutional research lab.

Design rules:

- Prioritize the Concentration Risk Dashboard and Passive Flow Shock Model.
- Keep Index Inclusion Simulator later unless specifically requested.
- Use calm, structured, research-oriented layouts.
- Use methodology panels, source panels, tables, charts, and footnotes.
- Avoid generic stock-dashboard styling.
- Avoid trading-app visual patterns.
- Avoid hype-driven copy.
- Make source and limitation metadata easy to find.
- Keep disclaimers visible near relevant models and data.

## Testing Requirements

When code is added later, agents must test:

- Formula correctness.
- Data metadata requirements.
- Missing/stale data handling.
- Error handling for invalid formula inputs.
- UI rendering for required disclaimers and data limitations.
- Absence of banned recommendation-style language where practical.

Every implemented formula must eventually have unit tests matching `MODEL_FORMULAS.md`.

If a task changes UI, run browser verification or provide screenshots when possible.

If tests cannot be run, explain why.

## Review/Autofix Workflow

For tasks affecting docs, data, formulas, finance language, UI, or roadmap:

1. Review as a skeptical finance professor.
2. Review as a college admissions reader.
3. Review as a software project manager.
4. Review as a compliance reviewer.
5. Fix all high-severity and medium-severity issues.
6. Report low-severity risks that remain.

High-severity examples:

- Investment advice.
- Price predictions.
- Official index data overclaims.
- Missing required data metadata rules.
- Future-agent instructions that allow the wrong product to be built.

Medium-severity examples:

- Vague owner workflow.
- Unrealistic roadmap.
- Weak acceptance criteria.
- Missing formula tests.
- Generic stock-dashboard framing.

## Review Checklist

Before completing any task, verify:

- The work follows the project thesis.
- No investment advice was added.
- No recommendation-style language was added except when listed as banned language.
- No price prediction claim was added.
- No exact official index data claim was added without explicit license support.
- ETF holdings are labeled only as proxy snapshots.
- Every data table rule includes source, source URL or citation label, snapshot date, import date, and limitation note.
- Formula changes match `MODEL_FORMULAS.md`.
- UI changes match the institutional research-lab identity.
- Tests or checks were run where relevant.
- Limitations are clearly stated.

## Required Response Format After Every Task

After every task, respond with:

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

## Final response format

For frontend website implementation or review tasks that use `frontend-website-polisher`, include this skill-specific summary inside the required project report:

- Changed:
- Why it improves the website:
- Tested:
- Remaining issues:
- Next best improvement:

Be specific. Do not use vague claims.
