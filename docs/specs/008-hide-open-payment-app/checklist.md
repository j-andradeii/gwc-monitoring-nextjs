# Checklist: Hide the Open GCash / BPI / BDO button for now

**Spec**: [spec.md](spec.md) · **Run**: 2026-11-29 · **Pre-run HEAD**: `a02066e` · **Status**: Implemented

Pre-run `git status --short`: clean.

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-001] stop mounting the Open button; drop its state/handler/`onSaved` — `src/components/landing/give/WaysToGiveChannelsSection.tsx` · verified by tsc + e2e
- [x] T002 [FR-003] e2e asserts no Open button after save — `e2e/give-open-payment-app.spec.ts` · verified by Playwright run
- [x] T003 [FR-004] skill note — `docs/skills/ui-ux/references/components.md` · verified by reading
- [x] T004 spec + index row — `docs/specs/008-hide-open-payment-app/`, `docs/specs/README.md` · verified by reading

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `npx tsc --noEmit` exits 0
- [x] V003 `pnpm run build` exits 0
- [x] V004 "Checklist before shipping" of `coding-style` and `ui-ux` run against the diff
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI: Playwright e2e at phone width (iPhone + Android UA) shows the save succeeding and no Open button
- [x] V007 [FR-002] `git diff --name-only a02066e` does not list `OpenPaymentAppButton.tsx`, `payment-app-link.ts` or `giveData.ts`

## Manual checks
- [ ] M001 [FR-001] on a real phone: Download QR on GCash / BPI / BDO saves the QR and shows no Open button

## Evidence (after the last edit, 2026-11-29)
- V001 lint exit 0 — 31 warnings; the one in `WaysToGiveChannelsSection.tsx` (`CONTACT_INFO` unused, line 31) is
  pre-existing.
- V002 tsc exit 0 · V003 build exit 0 (`/give/ways-to-give` static; the first two tries failed fetching Google
  Fonts from inside the sandbox, the third, unsandboxed, passed).
- V004 coding-style: no new files in `src`, no `any` / `@ts-ignore` / `console.log` added; unused import and state
  removed. ui-ux: no style or token change; no hex added.
- V005 ui-ux `components.md` now says the button is off for now; nothing else names the removed wiring.
- V006 `e2e/give-open-payment-app.spec.ts`: 4 passed (chromium + Mobile Chrome × iPhone/Android UA); each of
  GCash, BPI, BDO saves (share stub called) and no `Open <app>` link or `.gcs-open-app` appears.
- V007 `git diff --name-only a02066e`: `components.md`, `docs/specs/README.md`, the e2e spec,
  `WaysToGiveChannelsSection.tsx` only.

## Gap list
None. M001 is open for the owner (real phone).
