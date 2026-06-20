---
slug: is-the-sp-500-still-diversified
title: Is the S&P 500 Still Diversified?
subtitle: A draft research note on when a broad index can still produce concentrated exposure.
date: 2026-06-19
status: draft
tags:
  - S&P 500
  - Concentration risk
  - Cap weighting
  - HHI
summary: This note uses the concentration dashboard as its analytical backbone to ask whether a broad index can behave less like a diversified large-cap benchmark when a small number of large rows dominate weight and historical contribution.
sources:
  - title: S&P U.S. Indices Methodology
    citationLabel: SP_US_INDICES_METHODOLOGY
    url: https://www.spglobal.com/spdji/en/documents/methodologies/methodology-sp-us-indices.pdf
    importDate: 2026-06-19
    usedFor: Methodology context for float-adjusted market-cap weighting and index construction concepts.
  - title: ETF Holdings Proxy Snapshots
    citationLabel: ETF_HOLDINGS_PROXY_SNAPSHOTS
    url:
    importDate: 2026-06-19
    usedFor: Limitation reference for future proxy holdings imports that may support concentration calculations.
  - title: Project concentration dashboard
    citationLabel: PROJECT_CONCENTRATION_DASHBOARD
    url: /concentration
    importDate: 2026-06-19
    usedFor: Internal analytical tool for top-weight concentration, HHI, effective count, and historical contribution framing.
  - title: Project methodology page
    citationLabel: PROJECT_METHODOLOGY_PAGE
    url: /methodology
    importDate: 2026-06-19
    usedFor: Internal source hierarchy, formula, and limitation policy.
relatedTools:
  - label: Concentration Risk Dashboard
    href: /concentration
  - label: Methodology
    href: /methodology
limitationNote: Draft note only. It needs an imported, dated proxy snapshot before making any current concentration claim. ETF holdings are proxy snapshots only and are not official licensed index constituent or weight data.
---

## Analysis

The core question is not whether the S&P 500 is described as a broad large-cap benchmark. The sharper market-structure question is whether the weight distribution makes the portfolio behave like a much smaller economic exposure.

Cap-weighting naturally assigns more influence to companies with larger float-adjusted market value. That design can be sensible for representativeness, but it also means concentration can rise when the largest companies grow faster than the rest of the basket. A reader can see the headline 500-stock benchmark label and still miss the fact that the top-weight slice may carry much of the portfolio's movement.

The concentration dashboard is the right backbone for this question because it does not ask which security is attractive. It asks how much weight sits in the largest rows and how that distribution changes the effective shape of the basket. Top 5 weight and Top 10 weight describe the visible front of the distribution. HHI goes further by squaring each weight, which gives large positions more influence in the concentration score. The effective number of stocks converts HHI into an equal-weight equivalent count, making the result easier to explain to a nontechnical reader.

Return contribution matters for the same reason. A broad basket can include many rows, yet a small group can explain a large share of a historical move if those rows begin the period with high weights. That is historical attribution, not a forecast.

## Research contribution

This note reframes diversification as a measurable market-structure question rather than a constituent-count slogan. The research contribution is the proposed rubric: compare the headline count with top-weight concentration, HHI, effective number of stocks, and historical contribution before deciding whether the basket behaves like a broad exposure or a concentrated one.

What this would test in a later source-reviewed version:

- whether a dated proxy snapshot shows a large gap between constituent count and effective count
- whether the top-weight slice explains a disproportionate share of a historical period's movement
- whether the limitation note changes the reader's confidence in the dashboard output

## Assumptions

This draft assumes the project is using the concentration dashboard formulas defined in the methodology materials:

- `top_5_weight = sum(5 largest weight_i values)`
- `top_10_weight = sum(10 largest weight_i values)`
- `HHI = sum(weight_i ^ 2)`
- `effective_number_of_stocks = 1 / HHI`
- `return_contribution_i = beginning_weight_i * return_i`

The formulas require decimal weights, source labels, snapshot dates, import dates, and limitation notes. Without those fields, the post should stay in draft status.

## Limitations

This note does not make a current statement about S&P 500 concentration. The project needs an imported proxy snapshot with source metadata before it can discuss a dated measurement.

ETF holdings, if used later, must be described as proxy snapshots. They may differ from the underlying index because of sampling, cash positions, derivatives, timing, corporate actions, fund operations, or disclosure lag. They are not official licensed index constituent or weight data.

The methodology document is useful for index construction context. It does not, by itself, provide a live constituent or weight file inside this project.
