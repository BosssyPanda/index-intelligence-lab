# Index Intelligence Lab Data Policy

## Purpose

This policy defines which data Index Intelligence Lab may use, how data must be labeled, and which claims are prohibited.

Data provenance is part of the product. The project should teach readers how market-structure research depends on source quality, licensing, dates, and limitations.

## Data Source Hierarchy

Preferred source order:

1. Public official methodology documents for rules and definitions.
2. Public SEC EDGAR filings for issuer-level facts and filing context.
3. Peer-reviewed or well-cited academic research for market-structure context and limitations.
4. Public ETF holdings used only as proxy snapshots.
5. Public or properly licensed market price/volume data for historical liquidity and return calculations.
6. Manual CSV imports for sample, educational, or owner-prepared datasets.
7. Internal project methodology, dashboard, and model pages for explaining how this site applies its own assumptions.

No source category automatically proves exact current index membership or official index weight.

## Academic Research

Academic research may be used to frame market-structure mechanisms, prior empirical findings, changing effects over time, and model limitations.

Rules:

- Cite author or paper label, title, publication or working-paper date when available, URL or citation label, and import/review date.
- Use academic research for context and limitation framing, not as current index membership data.
- Do not treat one paper as proof of a deterministic price effect.
- If a URL is unavailable in the repository, show the citation label and mark the URL as unavailable.

## Internal Project References

Internal project pages may be cited by research notes to connect analysis with the methodology page, concentration dashboard, passive-flow model, or other V1 tools.

Rules:

- Label internal references as project references, not external market data.
- Include the route, review/import date, and the specific way the page or tool is used.
- Do not let an internal reference replace an external source when an external methodology, filing, academic, or data source is needed.

## Official Methodology Documents

Official methodology documents may be used to explain index rules, eligibility concepts, rebalancing processes, and committee discretion.

Rules:

- Cite provider, document title, document date when available, source URL or citation label, and import date.
- Treat methodology documents as rule references, not live constituent files.
- Do not claim a methodology document provides complete current index membership.
- Do not reproduce licensed text beyond fair summary and citation.
- Note that providers may update methodology, apply discretion, or use licensed data not available in this project.

## ETF Holdings Proxy Snapshots

Public ETF holdings may be used only as proxy snapshots for educational exposure analysis.

Required label:

```text
ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.
```

Rules:

- Include ETF name, issuer, source, source URL or citation label, snapshot date, import date, and limitation note.
- Do not call ETF holdings "the index," "official constituents," or "official weights."
- Explain that ETF holdings may differ from the underlying index because of sampling, cash positions, derivatives, timing, corporate actions, fund operations, and disclosure lag.
- Treat each holdings file as a dated snapshot, not a live feed.
- If multiple ETFs track similar indexes, do not merge them into "official index data."

## SEC EDGAR Data

SEC EDGAR data may be used for issuer facts, filings, share data context, and company disclosures.

Rules:

- Include company name, ticker if used, CIK when available, form type, filing date, accession number when available, source URL or citation label, import date, and limitation note.
- Do not imply SEC filings prove current index membership.
- Note that filings may be amended, stale, or based on specific reporting definitions.
- Use EDGAR data as context, not as a substitute for licensed index data.

## Market Price/Volume Data

Market price/volume data may be used for historical return contribution, liquidity, days-to-trade, and scenario inputs.

Rules:

- Include ticker, source, source URL or citation label, date range, snapshot date or download date, import date, and limitation note.
- State whether prices are adjusted or unadjusted.
- State whether volume is share volume, dollar volume, average daily volume, or another metric.
- Do not use market data to make price predictions or recommendations.
- If the source has delay, coverage, or licensing limitations, state them.

## Manual CSV Imports

Manual CSV imports may be used for sample data, educational datasets, and owner-prepared research files.

Rules:

- Every imported CSV must include or be assigned source, source URL or citation label, snapshot date, import date, and limitation note.
- The importer or data review step should reject, block, or clearly flag missing metadata.
- Preserve original column names where practical.
- Document transformations such as normalized weights, renamed fields, filtered rows, or joined sources.
- Manual CSV data must not be treated as verified official data unless the source and license explicitly support that claim.

## Required Metadata for Every Data Table

Every data table must include:

- Source.
- Source URL or citation label.
- Snapshot date.
- Import date.
- Limitation note.

Definitions:

- Source: The provider, filing system, issuer, ETF sponsor, manual dataset, or other origin.
- Source URL or citation label: A link or stable reference label that lets the owner trace the source.
- Snapshot date: The date the data represents.
- Import date: The date the data was added to the project.
- Limitation note: Plain-English text explaining what the data does not prove.

These fields are required for production, demo, and sample data.

## Data Freshness Rules

Data freshness must be visible.

Minimum rules:

- Methodology documents: show document date when available and import/access date.
- ETF holdings proxy snapshots: show holdings snapshot date and import date.
- SEC EDGAR data: show filing date and import date.
- Market price/volume data: show date range, download date, and import date.
- Manual CSV imports: show owner-assigned snapshot date and import date.

Suggested stale-data handling:

- If a dataset is intentionally historical, label it as historical.
- If a dataset is older than the user might assume, label it as stale or dated.
- If freshness is unknown, show "snapshot date unknown" and block production use until reviewed.
- Do not silently mix fresh and stale data in one table without visible notes.

## Handling Missing or Stale Data

Missing metadata:

- Do not show the table as authoritative.
- Show a clear missing-metadata warning.
- Require the owner or agent to add the missing source fields before using it in a flagship dashboard.

Missing numeric inputs:

- Do not fill with zero unless zero is the documented value.
- Use "not available" or exclude the row from the calculation with a visible note.

Stale data:

- Keep it only if the page is clearly historical or educational.
- Show the stale snapshot date.
- Do not compare stale data to current data without explaining the mismatch.

## Banned Data Claims

The project must not claim:

- Exact official S&P 500 constituents or weights unless explicitly provided and licensed.
- Exact official Nasdaq-100 constituents or weights unless explicitly provided and licensed.
- Exact official Dow constituents or weights unless explicitly provided and licensed.
- Exact official Russell constituents or weights unless explicitly provided and licensed.
- Real-time index membership without a verified licensed source.
- Complete passive ownership from ETF holdings alone.
- Exact passive flow from proxy holdings alone.
- Guaranteed index inclusion.
- A specific index committee decision.
- A future price move caused by index inclusion.

Preferred labels:

- "Proxy snapshot"
- "Scenario estimate"
- "Methodology-based screen"
- "Educational model"
- "Approximate exposure"
- "Historical sample"
- "Data limitation"
- "Not official licensed index data"
