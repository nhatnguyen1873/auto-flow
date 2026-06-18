# Auto Flow

A visual workflow builder and automation runner that enables users to design, execute, and monitor complex logical workflows represented as directed acyclic graphs (DAGs).

## Features

- **Visual Workflow Builder**: Interactive drag-and-drop node graph canvas powered by XYFlow (React Flow).
- **Durable Orchestration Engine**: Asynchronous, fault-tolerant execution of tasks using Inngest step functions.
- **Credential Manager**: Secure integration and connection of third-party APIs and services.
- **Execution Dashboard**: Real-time progress monitoring, logs, and historical run tracking.
- **Secure Authentication**: User authentication and session management built on Better-Auth.

## Architecture & Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS 4, Radix UI / Shadcn.
- **Interactive Canvas**: XYFlow (React Flow).
- **API Layer**: tRPC 11 (integrated with TanStack React Query) for type-safe client-server communication.
- **Database & ORM**: Prisma ORM with Neon (PostgreSQL database).
- **Durable Workflows**: Inngest SDK for serverless event-driven functions and retry-resilient orchestration.
- **AI Integrations**: Vercel AI SDK (Anthropic, OpenAI, Google).
- **Monitoring & Auth**: Sentry for error tracking, Better-Auth for sessions.

## Project Structure

- `src/features/`: Domain-driven modular features (`workflows`, `executions`, `credentials`, `auth`, `dashboard`).
- `src/inngest/`: Durable workflows, step-function orchestrators, and event channels.
- `src/trpc/`: Type-safe tRPC routers and API configuration.
- `prisma/`: Database schemas, migrations, and seeds.
