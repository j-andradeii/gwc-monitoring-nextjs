# Feature Specification: SOLID and DRY in the coding-style skill

**Issue**: none · **Branch**: `MIGRATION-TO-TANSTACK` · **Created**: 2026-11-29 · **Status**: Implemented

## Overview
The owner wants every class, component, hook and helper to follow the SOLID principles and DRY. The
`coding-style` skill (opened by every code task) gains a "SOLID and DRY" section that maps each principle to
this React/Next codebase, a matching checklist item, and a rule that code a task touches which breaks SOLID/DRY
is refactored in that task. `CLAUDE.md` and the skills index point to it.

## Source (verbatim)
> on this skill: 'docs/skills/coding-style'; I want you to ADHERE also to SOLID PRINCIPLES so make sure every
> class and components adhere to it and also the DRY principle do not repeat yourself; so do this when doing new
> code or when you do the implementation and if the class/code is not adhering SOLID and DRY apply it to the code

## User Scenarios & Acceptance
### Story 1 — New code follows SOLID and DRY (Priority: P1)
1. **Given** a code task, **When** Claude opens `coding-style`, **Then** it finds SOLID and DRY rules with
   examples from this codebase and a checklist line to run against the diff.
### Story 2 — Touched code is brought up to SOLID and DRY (Priority: P1)
1. **Given** a task that edits a file which breaks SOLID/DRY, **When** Claude implements it, **Then** it
   refactors the parts of that code the task touches and records the refactor in the task's spec.

## Requirements
- **FR-001** `docs/skills/coding-style/SKILL.md` gets a "SOLID and DRY" section: S, O, L, I, D and DRY, each
  translated to components / hooks / helpers / route handlers here, with real paths.
- **FR-002** The skill states the refactor rule: code the task touches that breaks SOLID/DRY is refactored in
  the same task (behaviour unchanged, listed in the spec); untouched files are left alone.
- **FR-003** The skill's description keywords and "Checklist before shipping" include SOLID/DRY.
- **FR-004** `CLAUDE.md` "Key rules" and `docs/skills/README.md` mention the rule — derived (keep the skills
  and index true).

## Edge Cases
- Conflict with "fixing a drift item is its own task": the user's request is the explicit ask that CLAUDE.md
  allows; the exception is scoped to touched code — checked by reading CLAUDE.md rule 3 and README rule 2.
- Over-abstraction: the section says to extract on the second real repeat, not speculatively — checked by reading.

## Rules & skills check
Skills read: `coding-style`. Docs-only change; no server/client, route, apiClient, schema, store or token rules
in range. Skills to update: `coding-style` (this change), `docs/skills/README.md`.

## Out of Scope
Refactoring existing code now. The rule applies from the next task on, to the code each task touches.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `npx tsc --noEmit` exit 0 · SC-003 build `n/a — docs only` · SC-004 every FR
built and verified.

## Assumptions & Open Questions
- "Class" read as any unit of code (components, hooks, stores, helpers, route handlers); the codebase has no
  classes of its own.
