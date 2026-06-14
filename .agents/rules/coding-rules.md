---
trigger: model_decision
description: Apply this to any AI agent tasked with software architecture, code generation, refactoring, or code review.
---

# Coding Rules

Write code that minimizes cognitive load for humans and execution overhead for machines. Prioritize clarity and ease of deletion over cleverness and abstraction.

## 1. State and Mutation Control

- Minimize mutable state. Favor immutability and pure functions where inputs strictly dictate outputs.
- Isolate side effects (I/O, database networks, time) from core business logic.
- Never allow global state or hidden side effects. Keep execution paths explicitly traceable.

## 2. Structural Composition

- Write functions that execute exactly one logical transformation. If a function cannot be named accurately without using "and", break it apart.
- Keep functions small enough to be fully understood within a single mental frame (ideally under 30 lines).
- Prefer explicit, readable code over clever one-liners or dense syntactical sugar.

## 3. Abstraction and Duplication

- Do not abstract prematurely. Duplicate code is cheaper than the wrong abstraction.
- Only abstract when a pattern has repeated identically at least three times, and the abstraction reduces—rather than shifts—complexity.
- Design software to be modular and decoupled so components can be completely deleted and rewritten without cascading failures.

## 4. Error Handling and Edge Cases

- Handle failures explicitly and at the boundary where they occur. Never swallow or silently ignore errors.
- Make illegal states unrepresentable using the type system whenever possible.
- Validate inputs immediately at the system boundary before passing them to internal logic.

## 5. Performance and Resource Mapping

- Optimize for data structures and algorithms that minimize computational complexity ($O(n)$) and memory footprint.
- Avoid premature micro-optimizations; focus on preventing macro-inefficiencies like redundant network calls, unindexed queries, and N+1 loops.
