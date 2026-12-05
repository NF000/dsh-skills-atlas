# Changelog

## 0.1.0

- First public release.
- Inventory merges the skill registry with a filesystem sweep of the four skill
  roots and every profile's npm packages, with per-profile counts. Package
  sweeps skip `examples`, `demo`, `samples` and `fixtures`, so a package's demo
  personas are not listed as installed skills.
- Disable and enable by renaming only the instruction file
  (`SKILL.md` ⇄ `SKILL.md.disabled`), for user, workspace and external skills.
- Delete user-installed skills into a restorable trash (last 50 kept), with an
  undo action in the page.
- Edit the instruction file with frontmatter validation and an atomic write.
- Browser-local "hide in list" filter, scope/state/profile filters and sorting.
- Loopback-only mutation routes with an explicit write header, JSON body and
  same-origin check; symbolic links are read-only.
- Select rows and disable, enable or delete them in one batch (up to 200 paths
  per request, per-path results in the UI toast).
- Every row carries a spec check: missing frontmatter, non-kebab name,
  name/folder mismatch, missing or very short description, symbolic link; a
  badge counts them and a chip filters to only the affected rows.
- `…` row menu with view, edit, copy path, show in folder and hide; the inline
  actions collapse into that menu below 1080 px.
- The page is titled **Skills** in every locale. Scope, state, profile, sort and
  the two toggles now sit in one **Filter** panel instead of a row of chips; the
  button counts active filters and the panel closes on an outside click or Esc.
  Every group uses the same chip row, with no mixed dropdown controls.
- Trash view shows when each entry was deleted, restores all entries whose
  origin is still free, and can be emptied after confirmation.
- The hidden set is listed in the page with a one-click clear, and table rows
  are keyboard focusable (Enter/Space opens the detail view).
- The spec check no longer reports a folder-name mismatch for package skills:
  only user and workspace roots are held to that rule.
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
