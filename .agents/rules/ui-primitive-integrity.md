---
trigger: model_decision
description: Apply when importing, configuring, or rendering elements from src/components/ui. Ensures layout consistency and prevents CSS entropy by enforcing strict token compliance and a structured escalation path
---

# UI Component Utilization

## Core Objective

Maximize the use of native component configurations within `src/components/ui` to maintain visual consistency and minimize CSS code entropy.

## Implementation Hierarchy

1. **Native Configuration:** Exhaust all built-in component props (`variant`, `size`, etc.) and internal configurations first.
2. **Minimal Overrides:** If variations are required, apply the absolute minimum number of utility classes that strictly align with existing design tokens. Never use arbitrary values (e.g., `w-[13px]`).
3. **Escalation Protocol:** If achieving the target design requires complex custom styling, structural overrides, or breaking component encapsulation, halt implementation. Present the issue to the user along with a proposed, token-compliant alternative.
