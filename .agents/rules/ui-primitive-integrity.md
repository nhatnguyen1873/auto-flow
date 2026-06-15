---
trigger: model_decision
description: Apply this rule whenever you are generating, modifying, or refactoring code that renders user interface elements or consumes components from the src/components/ui directory.
---

# Rule: UI Simplicity and Component Integrity

## Core Mandate

Prioritize design system compliance and minimal code variance over custom visual adjustments. Maximize the usage of predefined component configurations.

## Execution Guidelines

1. **Zero-Override Default:** Import and use components from `src/components/ui` exactly as they are designed. Rely strictly on their built-in props, arguments, and variants.
2. **Prohibition of Custom Styling:** Do not add custom CSS, inline styles, or overriding utility classes (e.g., Tailwind) to alter the margins, padding, colors, typography, or borders of a UI component.
3. **Strict Exception Handling:** If a layout absolutely demands customization that existing props cannot fulfill:
   - Implement the modification using the simplest structural layout container possible (e.g., a wrapping flex/grid container).
   - Do not duplicate or reverse-engineer existing component styles.
