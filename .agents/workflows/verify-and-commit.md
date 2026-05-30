---
description: Verifies formatting, linting, and building, and commits the changes using the provided commit message if successful.
---

# Verify and Commit

This workflow verifies code formatting, linting, and building, and commits changes if verification succeeds.

## Steps

1. **Verify Formatting, Linting, and Building**
   - Run `pnpm format:check` to check code formatting.
   - Run `pnpm lint` to check for linting errors.
   - Run `pnpm build` to verify the project builds successfully.
   - **Conditional Logic**:
     - **If** formatting, linting, or building fails (errors occur):
       - Summarize the specific errors.
       - Report the summary of errors to the user.
       - Terminate the workflow process.

2. **Commit Changes**
   - **Conditional Logic**:
     - **If** all verification checks in Step 1 succeed:
       - Stage all changes (e.g., `git add .`).
       - Commit the changes using the user-provided commit message.
