---
trigger: model_decision
description: this provides project coding standards
---

# Coding Standards

## 1. Path Resolution

- Strictly resolve all import paths using the aliases configured in `tsconfig.json` or `jsconfig.json`.
- Never use deep relative paths (e.g., `../`, `../../`).

## 2. Type-Only Imports

- Always use `import type` syntax when importing types, interfaces, or inline type declarations.
- Avoid mixing runtime values and compile-time types in a single non-type import statement to optimize tree-shaking.

## 3. UI Component Styling Consistency

- When using components from the `src/components/ui` directory, use them as simply as possible.
- Rely on their built-in style configurations rather than overriding styles or adding custom styling, unless it is absolutely necessary. This practice guarantees consistency and simplicity throughout the application.
