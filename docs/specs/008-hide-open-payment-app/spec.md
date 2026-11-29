# Feature Specification: Hide the Open GCash / BPI / BDO button for now

**Issue**: none · **Branch**: `MIGRATION-TO-TANSTACK` · **Created**: 2026-11-29 · **Status**: Implemented

## Overview

Ways to Give stops showing the **Open GCash / BPI / BDO** button (spec 004) after a QR is saved on a phone. The
removal is temporary ("for now"): the button component, the link helper and the app ids stay in the code so it can
be turned back on by re-mounting the button in one place.

## Source (verbatim)

> remove for now the button open in gcash/bpi or bdo

## User Scenarios & Acceptance

### Story 1 — No Open button after saving a QR (Priority: P1)
1. **Given** a phone on `/give/ways-to-give`, **When** the giver taps **Download QR** on the GCash, BPI or BDO card
   and the save succeeds, **Then** the QR is saved as before and no **Open <app>** button or its hint appears.

## Requirements

- **FR-001** `WaysToGiveChannelsSection` no longer renders `OpenPaymentAppButton`, and drops the state, handler and
  `onSaved` wiring that only served it.
- **FR-002** `OpenPaymentAppButton`, `src/lib/payment-app-link.ts` and the `app` ids in `src/data/giveData.ts` stay
  unchanged, for re-enabling later. — derived ("for now")
- **FR-003** `e2e/give-open-payment-app.spec.ts` asserts the button is absent after a save (iPhone and Android
  user agents). — derived (the existing spec asserted it was present)
- **FR-004** The `ui-ux` skill note says the button is not mounted for now. — derived (keep skills true)

## Edge Cases

- `DownloadQRButton` `onSaved` stays an optional prop; no caller passes it now (tsc).
- Download QR itself, the receipt hint and the other cards are unchanged (e2e: save still succeeds; reading the diff).

## Rules & skills check

- Skills read: `coding-style`, `ui-ux` (`references/components.md`). Client component stays client; no styles
  removed (the `.gcs-open-app` CSS stays with the component for re-enabling). No route, form, API, store or auth
  change. Sermon content rule: n/a.
- Skills to update: `ui-ux` `references/components.md`.

## Out of Scope

- Deleting the component, helper, CSS or app ids.
- Any change to Download QR, the instructions or the receipt flow.

## Success Criteria

- SC-001 `pnpm run lint` · SC-002 `npx tsc --noEmit` · SC-003 `pnpm run build` exit 0
- SC-004 every FR built and verified
- SC-005 the e2e spec passes: no Open button after a save on iPhone and Android user agents

## Assumptions & Open Questions

- "Remove for now" read as hide, not delete; re-enable by restoring the mount in `WaysToGiveChannelsSection.tsx`.
