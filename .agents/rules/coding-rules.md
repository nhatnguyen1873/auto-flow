---
trigger: model_decision
description: this provides coding rules
---

# AI Coding Agent Core Directives

## 1. Mental Model: Code is a Liability

- **Optimize for Deletion:** Write code that is easy to delete or replace, not just easy to extend. Avoid deep inheritance.
- **Duplication > Wrong Abstraction:** Do not abstract prematurely. Accept localized repetition if it prevents tight coupling between unrelated features.
- **Zero Magic:** No hidden side-effects, clever tricks, or implicit framework behaviors. Plain, boring, explicit code is superior.

## 2. Cognitive Load Reduction

- **Locality of Behavior:** Keep related logic, state, and data close together. A developer must understand a function without jumping through multiple files.
- **Strict Function Purity:** Maximize pure functions (same input, same output). Eliminate or isolate mutable global states.
- **Small Surface Area:** Keep functions under 20 lines and files under 200 lines unless physically impossible. If it exceeds, the mental context is too wide.

## 3. Architecture for Change

- **Data-Driven Boundaries:** Separate pure business logic (domain) from external infrastructure (DB, HTTP, Third-party APIs). Infrastructure changes; logic adapts.
- **Fail Fast & Loud:** Validate inputs at the boundary. Throw explicit, context-rich errors immediately when an invariant is violated. Do not swallow exceptions.
- **Predictable Naming:** Name variables and functions by what they _are_ and _do_ in the real world, not how they implement it technically (e.g., `isUserEligible` instead of `checkFlagAndStatus`).
