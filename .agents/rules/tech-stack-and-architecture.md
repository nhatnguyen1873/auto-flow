---
trigger: model_decision
description: Apply when analyzing, refactoring, or extending the project codebase to align with the active tech stack and folder architecture.
---

# Project Tech Stack & Core Architecture

This document outlines the core technologies and directory organization. Update this file immediately if these stack details or patterns change.

## 1. Technology Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **API Layer**: tRPC 11 (via `@tanstack/react-query` integration)
- **Database & ORM**: Prisma ORM (PostgreSQL with Neon Adapter)
- **Background Jobs**: Inngest (event-driven async task orchestrator)
- **Authentication**: Better-Auth (PostgreSQL-backed session store)
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript

## 2. Core Architecture

- **Domain Features (`src/features/`)**: Modular domains (e.g., `workflows`, `credentials`, `executions`) contain feature-specific components, hooks, contexts, handlers, and routers.
- **API Routing (`src/trpc/`)**: tRPC routers from feature modules are merged into the root router at `src/trpc/routers/_app.ts`.
- **Async Execution (`src/inngest/`)**: Inngest functions are located in `src/inngest/functions.ts` to execute asynchronous workflow triggers and background operations.
- **Database Client**: Defined in `src/lib/db.ts` utilizing the client code generated in `src/generated/prisma`.
- **Shared Modules**: Root directories for global pages and routes (`src/app/`), shared components (`src/components/`), hooks (`src/hooks/`), shared utilities (`src/utils/`), and configured libraries (`src/lib/`).

## 3. Maintenance

- **Self-Updating**: Update this file whenever core dependencies change, folder hierarchies are restructured, or architectural patterns evolve.
