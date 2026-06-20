"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type MotionRevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article";
};

export function MotionReveal({
  children,
  className,
  delay = 0,
  as = "div",
}: MotionRevealProps) {
  const reduceMotion = useReducedMotion();
  const supportsViewport =
    typeof window !== "undefined" && "IntersectionObserver" in window;
  const Component =
    as === "section" ? motion.section : as === "article" ? motion.article : motion.div;

  return (
    <Component
      className={cn(className)}
      initial={reduceMotion || !supportsViewport ? false : { opacity: 0, y: 14 }}
      animate={reduceMotion || supportsViewport ? undefined : { opacity: 1, y: 0 }}
      whileInView={reduceMotion || !supportsViewport ? undefined : { opacity: 1, y: 0 }}
      viewport={supportsViewport ? { once: true, margin: "-64px" } : undefined}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Component>
  );
}
