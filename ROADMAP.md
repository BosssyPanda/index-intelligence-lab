# Index Intelligence Lab Roadmap

## Purpose

This roadmap defines the build path from Phase 0 governance documentation to a credible V1 local or public version by Christmas.

The roadmap prioritizes admissions-facing market-structure research over generic stock-dashboard features.

## Feature Priority

Priority 1:

1. Concentration Risk Dashboard.
2. Passive Flow Shock Model.

Priority 2:

3. Methodology and data-source pages.
4. Institutional research-lab design polish.
5. Manual CSV or sample-data workflow with strict metadata.

Priority 3:

6. Index Inclusion Simulator.
7. Exportable research notes.
8. Expanded scenario library.

The Index Inclusion Simulator comes later because it is more fragile, more dependent on licensed data caveats, and easier for future agents to overclaim.

## What Not to Build Too Early

Do not build too early:

- Next.js app scaffolding before Phase 0 docs are stable.
- Complex databases before table metadata rules are implemented.
- User accounts.
- Payments.
- Brokerage integrations.
- Automated trading.
- Real-time index membership.
- Large scraper systems.
- A full Index Inclusion Simulator before concentration and passive-flow features are strong.
- Any feature that sounds like investment recommendations.

## Timeline to Christmas

Assumption: Christmas means December 25, 2026.

### Phase 1: Static Research Foundation

Target timing: June to July 2026.

Build:

- Static homepage.
- Project thesis section.
- Disclaimer section.
- Methodology overview page.
- Data policy page.
- Model formulas page.
- Institutional research-lab visual direction.

Acceptance criteria:

- The project title and thesis are visible immediately.
- The page clearly says this is educational market-structure research.
- The page does not look like a generic stock dashboard.
- No recommendation-style or price-prediction language appears.
- A nontechnical admissions reader understands the project direction.

### Phase 2: Data Foundation

Target timing: July to August 2026.

Build:

- Data schema or data file convention.
- Required fields: source, source URL or citation label, snapshot date, import date, and limitation note.
- Sample dataset or manual CSV import path.
- Missing/stale data warnings.
- ETF holdings proxy snapshot labeling.

Acceptance criteria:

- Tables cannot appear as complete without required metadata.
- ETF holdings are labeled only as proxy snapshots.
- No page claims exact official index constituent or weight data.
- Stale or missing data is visibly labeled.

### Phase 3: Concentration Risk Dashboard

Target timing: August to September 2026.

Build:

- Top 5 weight.
- Top 10 weight.
- HHI.
- Effective number of stocks.
- Return contribution.
- Data limitation panels.

Acceptance criteria:

- Dashboard is a flagship feature, not buried.
- Formula outputs match unit tests.
- Data source metadata appears near tables/charts.
- The page explains concentration risk without giving investment advice.

### Phase 4: Passive Flow Shock Model

Target timing: September to October 2026.

Build:

- Passive flow dollars.
- Passive flow shares.
- Days to trade.
- Float absorption.
- Drawdown stress.
- Assumption controls or clearly documented scenario inputs.

Acceptance criteria:

- Model outputs are labeled as scenario estimates, not predictions.
- Formula outputs match unit tests.
- Assumptions and limitations are visible.
- The model does not imply actual fund trading or future price movement.

### Phase 5: V1 Integration and Polish

Target timing: October to November 2026.

Build:

- Connect Phase 1 pages, data foundation, Concentration Risk Dashboard, and Passive Flow Shock Model into one coherent experience.
- Improve layout, navigation, and explanatory copy.
- Run compliance language review.
- Run browser verification.
- Prepare a short admissions narrative.

Acceptance criteria:

- A reviewer can navigate the whole V1 without extra explanation.
- Flagship features are easy to find.
- All data tables show required metadata.
- Tests/checks are documented.
- The site feels like an institutional research lab.

### Phase 6: First Public/Local Version

Target timing: November to December 25, 2026.

Build:

- Final local or public demo.
- Final copy pass.
- Final formula test pass.
- Final data-source review.
- Final compliance review.
- Optional deployment if the local version is stable.

Acceptance criteria:

- The project can be shown to an admissions reader.
- The project has a clear thesis, serious research design, and visible flagship features.
- No high or medium compliance issues remain.
- No high or medium data-source issues remain.
- Known limitations are documented.

## V1 Acceptance Criteria

V1 is accepted when:

- Homepage, methodology, data policy, Concentration Risk Dashboard, and Passive Flow Shock Model are usable.
- Every data table includes source, source URL or citation label, snapshot date, import date, and limitation note.
- Implemented formulas have tests.
- UI has been browser-verified.
- The project avoids recommendation-style language and price predictions.
- Public ETF holdings are labeled only as proxy snapshots.

## Final Version Acceptance Criteria

The Christmas version is accepted when:

- V1 acceptance criteria are met.
- The admissions narrative is clear.
- The design feels polished and institutional.
- The project has a documented demo path.
- Future work is clearly separated from current completed features.

## Weekly Operating Routine

Each week:

1. Pick one phase task.
2. Give Codex a boss-level command.
3. Require implementation, review, autofix, and test reporting in one response.
4. Review the final report.
5. Log what changed, what was tested, and what remains limited.
6. Commit only stable work.

## Project Log Template

```text
Week of:
Phase:
Goal:
Files changed:
What improved:
Tests/checks run:
Screenshots/browser verification:
Data or compliance issues found:
Auto-fixes made:
Remaining limitations:
Next task:
```

