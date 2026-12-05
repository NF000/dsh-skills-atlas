# Changelog

## 0.1.0

- First public release.
- Inventory merges the skill registry with a filesystem sweep of the four skill
  roots and every profile's npm packages, with per-profile counts.
- Disable and enable by renaming only the instruction file
  (`SKILL.md` ⇄ `SKILL.md.disabled`), for user, workspace and external skills.
- Delete user-installed skills into a restorable trash (last 50 kept), with an
  undo action in the page.
- Edit the instruction file with frontmatter validation and an atomic write.
- Browser-local "hide in list" filter, scope/state/profile filters and sorting.
- Loopback-only mutation routes with an explicit write header, JSON body and
  same-origin check; symbolic links are read-only.
- Write routes are registered as full HTTP handlers: the carrier answers
  `GET`/`HEAD` for resource routes and refuses other methods with 405 before a
  resource runs, so a resource-mounted POST could never reach its handler.
- Restore validates the recorded origin against the skill roots before moving
  anything back.
- Package edits and toggles are restricted to the package's `SKILL.md` /
  `SKILL.md.disabled`, so a stray markdown file inside a package cannot be
  renamed or rewritten.
- The page reads the trash once on load, so the toolbar button shows its count
  without opening it.
- English and Simplified Chinese UI, one original SVG icon, no runtime
  dependencies.
