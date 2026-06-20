// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MotionReveal } from "@/components/motion/motion-reveal";

vi.mock("motion/react", () => {
  const MotionComponent = ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    [key: string]: unknown;
  }) => <div data-motion-props={JSON.stringify(Object.keys(props))}>{children}</div>;

  return {
    useReducedMotion: () => true,
    motion: {
      div: MotionComponent,
      section: MotionComponent,
      article: MotionComponent,
    },
  };
});

describe("MotionReveal", () => {
  it("renders children through the isolated motion wrapper", () => {
    render(
      <MotionReveal>
        <p>Reduced-motion-aware content</p>
      </MotionReveal>,
    );

    expect(screen.getByText("Reduced-motion-aware content")).toBeInTheDocument();
  });
});
