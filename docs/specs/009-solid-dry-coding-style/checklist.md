# Checklist: SOLID and DRY in the coding-style skill

**Spec**: [spec.md](spec.md) · **Run**: 2026-11-29 · **Pre-run HEAD**: `9d44f50` · **Status**: Implemented

Pre-run `git status --short`: clean.

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-001, FR-002, FR-003] SOLID and DRY section, refactor rule, keywords, checklist — `docs/skills/coding-style/SKILL.md` · verified by reading
- [x] T002 [FR-004] key-rule bullet + rule 3 exception — `CLAUDE.md` · verified by reading
- [x] T003 [FR-004] index row + "How to use" rule 2 — `docs/skills/README.md` · verified by reading
- [x] T004 spec + index row — `docs/specs/009-solid-dry-coding-style/`, `docs/specs/README.md` · verified by reading

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `npx tsc --noEmit` exits 0
- [x] V003 `pnpm run build` — n/a — docs only
- [x] V004 "Checklist before shipping" of `coding-style` run against the diff
- [x] V005 `docs/skills/` and `CLAUDE.md` still true (every path named in the new section exists)
- [x] V006 UI — n/a — no UI change

## Manual checks
None.

## Gap list
None.

## Evidence (after the last edit, 2026-11-29)
- V001 lint exit 0 (31 warnings, all pre-existing; no `src/` file changed) · V002 tsc exit 0 · V003 n/a — docs only (every changed path is `*.md`).
- V004 coding-style checklist: no code added; the new section names only existing paths.
- V005 every path cited in the new section exists (`ls` check); the `FormInput.tsx` example was corrected after reading it (it does not forward `InputText` props) and added to "Legacy and drift".
- T001–T004: all paths listed in `git diff --name-only 9d44f50` or new in `git status --short`.
