---
slug: index-inclusion-effects-are-not-magic
title: Index Inclusion Effects Are Not Magic
subtitle: A draft research note on why passive-flow pressure is a scenario, not a deterministic market outcome.
date: 2026-06-19
status: draft
tags:
  - Passive flows
  - Index inclusion
  - Liquidity
  - Scenario analysis
summary: This note uses the passive flow model to explain why index membership changes can create modeled pressure under stated assumptions, while actual outcomes remain conditional on liquidity, timing, anticipation, hedging, arbitrage, and market conditions.
sources:
  - title: S&P U.S. Indices Methodology
    citationLabel: SP_US_INDICES_METHODOLOGY
    url: https://www.spglobal.com/spdji/en/documents/methodologies/methodology-sp-us-indices.pdf
    importDate: 2026-06-19
    usedFor: Methodology context for index changes, timing caveats, and provider discretion.
  - title: Greenwood and Sammon, The Disappearing Index Effect
    citationLabel: GREENWOOD_SAMMON_DISAPPEARING_INDEX_EFFECT
    url:
    importDate: 2026-06-19
    usedFor: Academic context, pending owner bibliographic review, for the idea that index inclusion effects are nuanced and can change over time.
  - title: Project passive flow model
    citationLabel: PROJECT_PASSIVE_FLOW_MODEL
    url: /flows
    importDate: 2026-06-19
    usedFor: Internal tool for scenario-based passive flow dollars, days-to-trade, and float absorption.
  - title: Project methodology page
    citationLabel: PROJECT_METHODOLOGY_PAGE
    url: /methodology
    importDate: 2026-06-19
    usedFor: Internal formula and limitation reference for scenario estimates.
relatedTools:
  - label: Passive Flow Shock Model
    href: /flows
  - label: Methodology
    href: /methodology
limitationNote: Draft note only. Model outputs are estimates based on stated inputs and assumptions. They are not predictions of actual fund activity, market impact, index committee decisions, or future security prices.
---

## Analysis

Index membership changes can matter because some funds and products attempt to track index weights. But the presence of passive assets does not turn an index event into a mechanical price outcome.

The passive flow model begins with an estimated passive demand formula:

```text
passive_flow_dollars = tracked_assets * (target_weight - current_weight)
passive_flow_shares = passive_flow_dollars / price
```

That formula is useful because it makes assumptions explicit. It separates the size of tracked assets, the hypothetical index weight, the current exposure, and the price input. The result is a scenario estimate of scale, not a statement about what market participants must do.

Days-to-trade and float absorption make the scenario more interpretable. Days-to-trade compares the modeled flow amount with historical liquidity. Float absorption compares the modeled share amount with a float estimate. These measures help readers understand whether a scenario is tiny, moderate, or large relative to the available trading base.

The hard part is that actual outcomes depend on more than the formula. Liquidity can absorb pressure differently across names and dates. Market participants may anticipate index events. Hedging, arbitrage, event timing, methodology details, and broad market conditions can all change the observed result. Academic work on the disappearing index effect reinforces the point that inclusion effects are nuanced and can change over time.

## Research contribution

This note separates modeled flow pressure from deterministic index-event storytelling. The research contribution is the proposed sensitivity frame: treat passive-flow output as a scale estimate, then ask how the conclusion changes when tracked assets, target weight, current exposure, liquidity, and float assumptions change.

What this would test in a later source-reviewed version:

- whether a scenario remains large after liquidity and float assumptions are made explicit
- whether anticipation and arbitrage make a simple flow calculation incomplete
- whether academic evidence changes how confidently the project explains index-event mechanics

The Greenwood/Sammon source is included as a citation label pending owner bibliographic review. This draft should not quote that paper or treat the citation as complete until the owner adds full source details.

## Assumptions

This draft assumes the project is using the passive-flow formulas defined in the methodology materials:

- `passive_flow_dollars = tracked_assets * (target_weight - current_weight)`
- `passive_flow_shares = passive_flow_dollars / price`
- `days_to_trade = abs(passive_flow_shares) / average_daily_volume`
- `days_to_trade = abs(passive_flow_dollars) / average_daily_dollar_volume`
- `float_absorption = passive_flow_shares / float_shares`

The formulas require source labels, date fields, units, and visible assumptions. Any scenario that lacks those inputs should remain clearly labeled as incomplete.

## Limitations

This note does not predict actual fund activity, market impact, index provider decisions, or future security prices. It does not infer a specific committee decision.

The passive flow model does not replace source review. Tracked assets, liquidity, float, price, and current exposure can all be stale, incomplete, or defined differently across providers.

The research question is about market-structure mechanics. It is not a security recommendation, not a timing tool, and not a claim that index membership changes produce deterministic price movement.
