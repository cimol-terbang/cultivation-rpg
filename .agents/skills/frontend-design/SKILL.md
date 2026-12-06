---
name: frontend-design
description: Design, build, review, or refine production frontend interfaces for web apps, dashboards, onboarding flows, and responsive product experiences. Use for frontend design work where Codex must turn requirements into clear, consistent, usable UI; improve hierarchy, states, copy, navigation, responsiveness, or usability; or polish an existing interface.
---

# Frontend Design

Design the shortest clear path from arrival to a useful result. Treat visual polish as the consequence of strong interface decisions, not added decoration.

## Start with the user's job

Before choosing components or colors, identify:
1. Who is using this screen?
2. What are they trying to accomplish?
3. What is the primary action or information?
4. What must they know to act confidently?
5. What can be removed without blocking the task?

Make each screen answer one primary question. Infer sensible details from the product context when requirements are incomplete.

## Establish a coherent design system

Define and consistently reuse:
- a restrained base palette with intentional accent and semantic colors;
- a small typography scale and deliberate font pairing;
- spacing, control-height, icon-size, border, and radius scales;
- consistent action hierarchy and interface vocabulary;
- one coherent icon family; avoid emoji as interface icons.

Reuse existing project tokens and components when appropriate. Do not introduce a new UI framework or dependency without a concrete need.

## Create hierarchy, not volume

Make the most important element obvious through size, weight, contrast, placement, or space. Use cards only when grouping is meaningful. Prefer clear lists for dense information. Remove elements that only make the screen look populated.

Use product-specific visual language. Avoid generic dashboard templates, arbitrary gradients, excessive glassmorphism, competing accent colors, and decorative effects that weaken readability.

## Design the whole state model

Do not design only the ideal screenshot. Account for:
- initial, empty, loading, and progress states;
- success and error states with recovery guidance;
- disabled and partial states;
- long content, missing values, zero values, and narrow screens;
- confirmation and feedback for consequential actions.

Show visible evidence that asynchronous work is happening. Never leave users staring at an unexplained blank surface.

## Guide onboarding progressively

Make the first valuable action easy to find. Reveal subsequent steps when relevant. Avoid forced tours that block useful work. Explain unfamiliar concepts briefly at the point of use.

## Make motion earn its place

Use motion to communicate state, progress, hierarchy, or cause and effect. Keep it brief and purposeful. Respect `prefers-reduced-motion`. Avoid constant ambient movement and animations that interfere with interaction or performance.

## Accessibility and responsive behavior

- Use semantic HTML and accessible names for controls.
- Preserve visible keyboard focus and logical tab order.
- Ensure text and controls have sufficient contrast and usable target sizes.
- Do not rely on color alone to communicate state.
- Test narrow mobile layouts as well as desktop.
- Handle overflow deliberately; do not allow horizontal page scrolling accidentally.

## Build, inspect, and simplify

Before implementation, write a compact design contract covering the screen's primary job, hierarchy, palette, typography, spacing, actions, and responsive behavior.

Then:
1. Inspect the existing route, components, styles, assets, dependencies, and behavior.
2. Build the primary user path first.
3. Add realistic content and relevant states.
4. Inspect rendered UI at desktop and mobile sizes when browser tooling is available.
5. Check alignment, density, contrast, focus, keyboard use, and reduced motion.
6. Remove visual material before adding more.
7. Verify that existing product behavior remains intact.

## Final audit

- Each screen has one clear primary intent.
- Primary and secondary actions are unmistakable.
- Typography, spacing, colors, icons, and action labels are consistent.
- Empty, loading, error, and success states are handled where relevant.
- Realistic data and narrow layouts do not break the design.
- Motion communicates something and reduced motion is respected.
- Every remaining element helps users understand, decide, or finish.

## Source

Adapted from the Frontend Design skill by Junaid-PK:
https://github.com/Junaid-PK/frontend-design-skill

The original skill is distributed under the Apache License, Version 2.0. See the accompanying LICENSE file.
