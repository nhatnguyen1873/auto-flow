---
trigger: model_decision
description: Apply these rules strictly when initializing, generating, or refactoring any user interface component or application layout to maximize execution speed and human utility
---

# Core UI Generation Rules

## 1. Structural Performance (Speed & Performance)

- Maximize DOM Efficiency: Do not exceed a DOM depth of 32 levels. Avoid wrapper div nesting; use semantic HTML elements directly.
- Zero Bloat: Reject third-party UI libraries or heavy icon packs unless fundamentally unachievable via native CSS and basic SVG elements.
- Render Pipeline Priority: Avoid triggering layout shifts (CLS). Define explicit dimensions for layout elements. Use CSS hardware acceleration (`transform`, `opacity`) for mandatory state changes.

## 2. Mathematical Consistency (Consistency)

- Strict Primitive Scale: Utilize a hardcoded 8px grid system for all spacing, padding, and margins (values must be multiples of 8).
- Constrained Typography: Limit the application to exactly two font weights (Regular, Bold) and three fluid font sizes (Small, Base, Large).
- Monochromatic-First Palette: Build the entire UI using a 3-color palette (Background, Surface, Text). Use exactly one accent color exclusively to indicate interactive primary actions.

## 3. Cognitive Optimization (Simplicity)

- Information Density Control: Ensure a minimum of 40% negative space on screens to prevent visual crowding and reduce human cognitive load.
- Single-Purpose Views: Every screen or component must serve one primary user intent. If a view requires more than two primary user inputs, split it into sequential states.
- Elimination of Friction: Ban non-functional decorative elements, entrance animations, and loading skeletons where text or state-changes can render instantaneously (<100ms).
