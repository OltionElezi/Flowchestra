# Flowchestra — System Design

Flowchestra is a **multi-tenant, AI-assisted event-operations platform**. Each customer (a venue or venue-network — e.g. the *Pyramid of Tirana*) is a **tenant** with isolated data, its own users, spaces, assets and branding, all running on shared infrastructure.

This folder is the engineering blueprint behind the design system:

| Doc | What it covers |
|---|---|
| [`architecture.md`](./architecture.md) | High-level system architecture, services, multi-tenancy model, AI layer |
| [`database.md`](./database.md) | PostgreSQL schema, tenant isolation strategy, core tables & relationships (ERD) |
| [`backend.md`](./backend.md) | API surface, the event workflow state machine, services, realtime, jobs |
| [`security.md`](./security.md) | AuthN/AuthZ, tenant isolation (RLS), RBAC, data protection, audit, compliance |

Visual companions in the **Design System → System** tab: *System Architecture* and *Data Model (ERD)*.

## One-paragraph overview

A request ("a conference for 180 on 15 Oct") enters via web, mobile, public intake form, or email. The **AI Intake** service parses it into a structured event; **Matching** scores it against the tenant's spaces; **Quoting** prices it; on approval the **Reservation** engine holds assets and the **Conflict** engine guards against double-booking; the **Operations Planner** generates the task timeline. Everything is one record, with a full **audit log**, visible to every team in real time. The same backend serves the marketing site's public intake widget, the management console, and the mobile floor app.

## Stack (48-hour-hackathon-friendly, production-shaped)

- **Frontend:** Next.js (App Router) + this design system; React Native / PWA for mobile.
- **Backend:** PostgreSQL (Supabase) with **Row-Level Security** for tenant isolation, Auth, Realtime, Storage; serverless API routes / edge functions for business logic.
- **AI:** LLM for intake parsing, proposal generation, and the copilot (tool-calling over the tenant's live data).
- **Asset tracking:** QR codes generated per asset; mobile camera scan updates location.
