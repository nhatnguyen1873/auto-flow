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
