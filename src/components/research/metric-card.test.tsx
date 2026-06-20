// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MetricCard } from "./metric-card";

describe("MetricCard", () => {
  it("renders a labeled demo metric with limitation context", () => {
    render(
      <MetricCard
        label="Top 5 Weight"
        value="Demo 42.8%"
        description="Mock concentration metric for shell testing."
        note="Demo data only. Real snapshots will be imported later."
      />,
    );

    expect(screen.getByText("Top 5 Weight")).toBeInTheDocument();
    expect(screen.getByText("Demo 42.8%")).toBeInTheDocument();
    expect(
      screen.getByText("Demo data only. Real snapshots will be imported later."),
    ).toBeInTheDocument();
  });
});
