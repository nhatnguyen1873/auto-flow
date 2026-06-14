---
trigger: model_decision
description: Apply these rules during any code generation, refactoring, or review task to minimize cognitive friction, restrict state explosion, and ensure the codebase can adapt to shifting requirements with minimal resistance.
---

# Coding Rules

## 1. Maximize Understandability (Minimize Cognitive Load)

- **Localize State:** Keep mutable state tightly bounded. Avoid global or shared mutable states that require tracking across multiple files.
- **Linear Execution:** Write code that reads from top to bottom. Avoid deep nesting, unnecessary callbacks, or clever one-liners that obscure intent.
- **Semantic Naming:** Name variables, functions, and classes after the real-world domain concepts they represent, not their underlying data types or technical implementation details.

## 2. Isolate the Blast Radius (Design for Change)

- **Separation of Concerns:** Uncouple pure business logic (calculations, rules) from side effects (I/O, database networks, UI).
- **Composition over Hierarchy:** Build complex behavior by combining small, focused, independent modules rather than deep class inheritance hierarchies.
- **Single Reason to Change:** Structure modules so that a change in an external dependency or business rule only forces a rewrite in one distinct place.

## 3. Ruthless Efficiency & Simplicity

- **YAGNI (You Aren't Gonna Need It):** Never write code to support hypothetical future features. Code for the concrete constraints of today, designed cleanly enough to be adapted tomorrow.
- **Prefer Duplication over Wrong Abstraction:** If two pieces of code look similar but serve different domain concepts, leave them duplicate. A premature abstraction is far more expensive to undo than merging duplicate code later.
- **Dead Code Elimination:** Aggressively delete unused parameters, functions, and dead branches. Do not comment them out; trust version control.
