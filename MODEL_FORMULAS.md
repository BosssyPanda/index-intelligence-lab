# Index Intelligence Lab Model Formulas

## Purpose

This file defines the transparent formulas used by Index Intelligence Lab for concentration risk, passive-flow scenarios, liquidity stress, and drawdown stress.

Every formula is educational. Outputs are scenarios or historical calculations, not investment advice, recommendations, or price predictions.

## Modeling Rules

- Every formula must eventually have unit tests.
- Inputs must connect back to source, source URL or citation label, snapshot date, import date, and limitation note.
- Public ETF holdings must be labeled only as proxy snapshots.
- Formula outputs must show units.
- Missing or invalid inputs must create clear validation errors.
- Models must not imply exact official index weights unless licensed data is explicitly provided.

## Input Units

Required input units:

- `weight_i`: decimal weight, where 5% is `0.05`.
- `return_i`: decimal return, where 2% is `0.02`.
- `price`: currency per share.
- `shares`: share count.
- `tracked_assets`: currency.
- `average_daily_volume`: shares per day.
- `average_daily_dollar_volume`: currency per day.
- `float_shares`: shares.
- `target_weight`: decimal weight.
- `current_weight`: decimal weight.
- `stress_return_i`: decimal return, usually negative for drawdown scenarios.

Weights may be displayed as percentages, but calculations should use decimals.

## Output Units

Required output units:

- Top 5 weight: percent.
- Top 10 weight: percent.
- HHI: decimal and optional 0-10,000 scale.
- Effective number of stocks: count.
- Return contribution: percentage points.
- Passive flow shock: currency and shares.
- Days to trade: trading days.
- Float absorption: percent of float.
- Drawdown stress: percent or percentage points.

## Top 5 Weight

Purpose:

- Measure how much of an index or proxy basket is concentrated in the five largest weights.

Formula:

```text
top_5_weight = sum(5 largest weight_i values)
```

Output:

- Percent of index or proxy basket.

Important rule:

- Sort by weight before selecting the top five. Do not assume the first five rows are the largest.

## Top 10 Weight

Purpose:

- Measure how much of an index or proxy basket is concentrated in the ten largest weights.

Formula:

```text
top_10_weight = sum(10 largest weight_i values)
```

Output:

- Percent of index or proxy basket.

Important rule:

- Sort by weight before selecting the top ten. Do not assume the first ten rows are the largest.

## HHI

HHI means Herfindahl-Hirschman Index.

Purpose:

- Measure concentration across all included securities.

Formula:

```text
HHI_decimal = sum(weight_i ^ 2)
HHI_10000 = HHI_decimal * 10000
```

Output:

- Unitless concentration score.

Interpretation:

- Higher HHI means more concentration.

## Effective Number of Stocks

Purpose:

- Convert HHI into the number of equally weighted stocks that would create the same concentration score.

Formula:

```text
effective_number_of_stocks = 1 / HHI_decimal
```

Output:

- Count.

Interpretation:

- Lower effective count means higher concentration.

## Return Contribution

Purpose:

- Explain how much each security contributed to a historical basket return.

Formula:

```text
return_contribution_i = beginning_weight_i * return_i
total_return = sum(return_contribution_i)
```

Output:

- Percentage points.

Required caveat:

- Return contribution explains a past or hypothetical period. It is not a forecast.

## Passive Flow Shock

Purpose:

- Estimate hypothetical dollar and share pressure from a modeled index weight change or inclusion scenario.

Inputs:

- `tracked_assets`
- `target_weight`
- `current_weight`
- `price`

Formula:

```text
passive_flow_dollars = tracked_assets * (target_weight - current_weight)
passive_flow_shares = passive_flow_dollars / price
```

Output:

- Currency.
- Shares.

Required caveat:

- This is a scenario estimate. It is not a prediction of actual trading, fund behavior, index committee decisions, or future price movement.

## Days to Trade

Purpose:

- Estimate the size of a passive-flow scenario relative to normal trading liquidity.

Share-volume formula:

```text
days_to_trade = absolute_value(passive_flow_shares) / average_daily_volume
```

Dollar-volume formula:

```text
days_to_trade = absolute_value(passive_flow_dollars) / average_daily_dollar_volume
```

Output:

- Trading days.

Required caveat:

- Days to trade is a liquidity scale measure, not a prediction that trading will occur over that exact number of days.

## Float Absorption

Purpose:

- Estimate how much of public float is represented by a passive-flow scenario.

Formula:

```text
float_absorption = passive_flow_shares / float_shares
```

Output:

- Percent of float.

Required caveat:

- Float data can be stale or defined differently across sources.

## Drawdown Stress

Purpose:

- Estimate how a hypothetical decline in selected holdings would affect a basket.

Formula:

```text
drawdown_stress = sum(weight_i * stress_return_i)
```

Output:

- Percent or percentage points of basket impact.

Required caveat:

- Drawdown stress is a hypothetical stress scenario. It is not a price prediction.

## Edge Cases

Formula implementations must handle:

- Fewer than five securities for Top 5 weight.
- Fewer than ten securities for Top 10 weight.
- Weights that do not sum to 1.0.
- Missing weights.
- Negative weights from short, derivative, or data-error rows.
- Zero or missing price.
- Zero or missing average daily volume.
- Zero or missing average daily dollar volume.
- Zero or missing float shares.
- Missing current weight.
- Negative passive flow values.
- Stale or missing source metadata.

Default behavior:

- Do not silently coerce missing numeric values to zero.
- Return a validation error when a denominator is zero or missing.
- Allow negative passive flow values only when labeled as modeled outflow or reduction.
- If weights do not sum close to 1.0, show a normalization warning or use documented normalized weights.

## Required Formula Tests

Future code must include unit tests proving:

- Top 5 weight sums the five largest weights.
- Top 5 weight works with fewer than five rows.
- Top 10 weight sums the ten largest weights.
- Top 10 weight works with fewer than ten rows.
- HHI equals the sum of squared decimal weights.
- HHI 0-10,000 scale equals decimal HHI multiplied by 10,000.
- Effective number of stocks equals `1 / HHI_decimal`.
- Effective number of stocks errors when HHI is zero.
- Return contribution equals beginning weight multiplied by return.
- Total return equals the sum of return contributions.
- Passive flow dollars equals tracked assets multiplied by target weight minus current weight.
- Passive flow shares equals passive flow dollars divided by price.
- Passive flow shares errors when price is zero or missing.
- Days to trade works with share volume.
- Days to trade works with dollar volume.
- Days to trade errors when the selected volume denominator is zero or missing.
- Float absorption equals passive flow shares divided by float shares.
- Float absorption errors when float shares are zero or missing.
- Drawdown stress equals the weighted sum of stress returns.
- Negative passive flow is labeled as an outflow or reduction, not as advice.
- Missing source metadata blocks production display for data-backed formula output.

