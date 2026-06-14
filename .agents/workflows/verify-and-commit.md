---
description: Verifies coding rules compliance, formatting, linting, and building, and commits the changes using the provided commit message if successful.
---

# Verify and Commit

This workflow verifies coding rules compliance, formatting, linting, and building, and commits changes if verification succeeds.

## Steps

1. **Verify Coding Rules Compliance**
   - Review all code changes against the rules defined in [coding-rules.md](file:///Users/nhatnguyen/Documents/source-code/auto-flow/.agents/rules/coding-rules.md).
   - Ensure the implementation aligns with core principles:
     - **Maximize Understandability**: Keep state localized, execution linear, and names semantic.
     - **Isolate the Blast Radius**: Separate concerns, favor composition, and ensure a single reason to change.
     - **Ruthless Efficiency & Simplicity**: Adhere to YAGNI, prefer duplication over wrong abstraction, and eliminate dead code.
   - **Conditional Logic**:
     - **If** any code change violates the coding rules:
       - Summarize the specific violations.
       - Report the summary of violations to the user.
       - Terminate the workflow process.

2. **Verify Formatting, Linting, and Building**
   - Run `pnpm format:check` to check code formatting.
   - Run `pnpm lint` to check for linting errors.
   - Run `pnpm build` to verify the project builds successfully.
   - **Conditional Logic**:
     - **If** formatting, linting, or building fails (errors occur):
       - Summarize the specific errors.
       - Report the summary of errors to the user.
       - Terminate the workflow process.

3. **Commit Changes**
   - **Conditional Logic**:
     - **If** all verification checks in Step 1 and Step 2 succeed:
       - Stage all changes (e.g., `git add .`).
       - Commit the changes using the user-provided commit message.
