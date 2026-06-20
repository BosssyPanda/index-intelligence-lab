---
name: frontend-website-polisher
description: Automatically use for website frontend work: UI, UX, landing pages, SaaS UI, dashboards, responsive layout, visual design, animation, motion, micro-interactions, hover states, page transitions, scroll effects, accessibility, performance, Lighthouse, browser QA, Figma-to-code, design review, frontend polish, modernizing boring pages, fixing ugly UI, making a site premium, improving spacing, typography, hierarchy, CTAs, forms, navigation, cards, modals, menus, and production frontend quality. Do not use for backend-only, database-only, API-only, infrastructure-only, or game-design tasks.
---

# Frontend Website Polisher

# Automatic activation policy

This skill is the default specialist for frontend website work in this repository.

Use this skill automatically when the task involves any of:

- Website frontend
- UI design
- UX design
- Landing pages
- Marketing pages
- SaaS pages
- Dashboards
- Admin panels
- Product pages
- Portfolio pages
- Auth pages
- Pricing pages
- Forms
- Navigation
- Headers
- Footers
- Cards
- Modals
- Menus
- Tabs
- Accordions
- Carousels
- Responsive layout
- Mobile layout
- Visual hierarchy
- Typography
- Spacing
- Color
- Design systems
- Components
- Animation
- Motion
- Micro-interactions
- Hover states
- Press states
- Focus states
- Page transitions
- Scroll effects
- Loading states
- Skeleton states
- Empty states
- Error states
- Accessibility
- Keyboard navigation
- Reduced motion
- Performance
- Lighthouse
- Browser QA
- Chrome DevTools inspection
- Playwright testing
- Figma implementation
- Figma-to-code work
- Making a website look modern
- Making a website look premium
- Making a frontend look less boring
- Reviewing frontend quality
- Fixing ugly UI
- Improving polish

Do not wait for the user to explicitly say "use this skill."

If a user asks a natural frontend request such as:

- "make the website better"
- "improve the frontend"
- "make this look professional"
- "add animation"
- "add motion"
- "make it responsive"
- "fix the landing page"
- "polish the UI"
- "make the dashboard cleaner"
- "make the hero section better"
- "make it premium"
- "review the frontend"
- "fix the design"

then treat the skill as activated and follow the full workflow.

Only skip this skill when the task is clearly backend-only, database-only, infrastructure-only, CLI-only, test-only with no UI impact, or explicitly about game design instead of website/frontend design.

## Prime directive

Every frontend website task must improve at least one of these:

1. Visual hierarchy
2. Layout quality
3. Responsiveness
4. Motion and micro-interactions
5. Accessibility
6. Performance
7. Content clarity
8. Conversion clarity
9. Component consistency
10. Browser-tested reliability

Never finish by saying the implementation is complete unless the UI has been inspected, tested, and checked against the project's quality bar.

## Required workflow for frontend website tasks

1. Inspect the current repo structure.
2. Identify the framework, styling system, animation libraries, and existing scripts.
3. Inspect existing pages/components before changing them.
4. Identify the actual user goal of the page or flow.
5. Improve layout and hierarchy before adding animation.
6. Add motion only where it improves clarity, feedback, or delight.
7. Add or update tests/stories where the project supports them.
8. Run available checks.
9. If browser tools are available, inspect the actual UI in browser.
10. Fix issues found during inspection.
11. Report what changed, why it improves the website, and what was tested.

## Motion rules

Motion must communicate meaning, hierarchy, feedback, or delight. Do not add random animation just because it is possible.

Use motion for:

- Button hover/press feedback
- Menu open/close
- Modal/dialog enter and exit
- Toast/notification enter and exit
- Card hover lift or reveal
- Section entrance when appropriate
- Scroll-linked storytelling when useful
- Loading skeletons and progress
- Form validation feedback
- Step transitions
- Pricing toggle transitions
- Tabs and segmented controls
- Accordion expand/collapse
- Carousel or gallery transitions
- Hero visual emphasis
- Micro-interactions on important CTAs

Animation should be:

- Fast
- Purposeful
- Smooth
- Interruptible when possible
- Respectful of reduced-motion preferences
- Consistent with the design system
- Implemented without causing layout shift or jank

Use the smallest suitable tool:

- CSS transitions/animations for simple hover, focus, opacity, transform, and loading effects.
- Motion for React layout animation, shared layout, gestures, springs, enter/exit animation, and component-state-driven animation.
- GSAP for advanced timelines, cinematic sequences, ScrollTrigger-style choreography, SVG/canvas animation, or complex hero/scroll sections.
- Rive for interactive vector illustrations or state-machine-driven brand animations.
- Lottie for exported motion graphics.
- Three.js or React Three Fiber only when 3D/WebGL is truly worth the performance cost.

## Browser inspection rule

If Chrome DevTools MCP is available:

- Open the local app.
- Inspect console errors.
- Inspect layout and responsive behavior.
- Check hover/focus/interaction states where relevant.
- Run Lighthouse or equivalent audits when performance, accessibility, SEO, or best practices are relevant.
- Record/evaluate performance traces when animation, scroll, layout shift, or jank is relevant.
- Fix console errors, layout breaks, obvious jank, and critical Lighthouse issues where safe.

If Playwright MCP is available:

- Navigate through the main page or flow.
- Test primary CTA behavior.
- Test forms or interactive components if present.
- Test keyboard navigation on critical controls.
- Test mobile or narrow viewport behavior if supported.
- Capture screenshots when useful for visual verification.
- Verify the user cannot get stuck on the critical path.

If Figma MCP is available and a Figma link/design exists:

- Pull design context from the relevant selected frame or node.
- Reuse variables, components, auto layout, and design-system context where possible.
- Do not approximate design details when structured Figma context is available.

## Done definition

A frontend website task is not done until:

- The app builds or the repo's equivalent validation passes.
- The primary page/flow works.
- The UI is responsive.
- Important actions have feedback.
- Motion is purposeful and not excessive.
- The visual hierarchy is clear.
- There are no obvious broken layouts.
- There are no obvious console-breaking errors.
- Accessibility basics are respected.
- Performance was considered.
- Tests/checks were run or a clear reason is given.
- The final response includes exact test commands and results.

## Output format after using this skill

Report:

- Changed:
- Why it improves the website:
- Tested:
- Remaining issues:
- Next best improvement:

Do not produce vague claims like "improved UI." Be specific.
