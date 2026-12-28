# Changelog

## 0.2.2

- Support DSH `0.4.0-rc.1`: read workspace skill roots from each workspace's
  default environment (`workspaceRegistry.environments`), where DSH 0.4 moved
  the directories formerly exposed as `Workspace.path`. Keep the old
  `workspace.path` read as a fallback for DSH 0.3.x.
- Widen `engines.dsh` to `^0.3.0-rc.1 || ^0.4.0-rc.1`.

## 0.2.1

- First npm release.
- Add the Skills page screenshot, `screenshots.json`, and npm install
  instructions to the READMEs.
- Enable, disable and delete success messages now appear as a floating toast
  at the bottom right and disappear after three seconds. Errors stay inline
  until the next action.

## 0.2.0

- Simplify the plugin to one Skills management page. The page lists user-level
  and workspace-level skills, supports search, enables/disables them in place,
  and permanently deletes user-installed skills after confirmation.
- Remove the registry inventory, cross-profile and npm-package scanning,
  editing/viewing `SKILL.md`, the trash and restore views, batch actions,
  reveal/copy path, list hiding, filter panel, spec checks and unused profile
  counts.
- Delete is now permanent: there is no trash and no undo. Workspace skills
  remain read-only for deletion.
- The plugin now exposes only three routes:
  `GET /skills-atlas/skills`, `POST /skills-atlas/toggle` and
  `POST /skills-atlas/delete`.
- Breaking for users of the removed features. Tests, READMEs and the detail
  document describe the smaller scope.

## 0.1.1

- Widen `engines.dsh` to `^0.3.0-rc.1`. DSH 0.3.0-rc.1 refused the previous
  `^0.2.3-alpha.2` range with `incompatible-version`, because a caret on a
  `0.x` range never accepts a newer minor. No code change was needed: none of
  the Client slot ids, host services or routes this page uses changed between
  the two versions.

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
- Browser-local "hide in list" filter with a clear-hidden bar above the table.
- Loopback-only mutation routes with an explicit write header, JSON body and
  same-origin check; symbolic links are read-only.
- Select rows and disable, enable or delete them in one batch (up to 200 paths
  per request, per-path results in the UI toast).
- `…` row menu with view, copy path, show in folder and hide; the inline
  actions collapse into that menu below 1080 px.
- The page is titled **Skills** in every locale. The **Filter** panel keeps only
  scope and state; search covers the rest and the list is always sorted by name.
  The button counts active filters and the panel closes on an outside click or
  Esc.
- Trash view shows when each entry was deleted, restores all entries whose
  origin is still free, and can be emptied after confirmation.
- The hidden set is listed in the page with a one-click clear, and table rows
  are keyboard focusable (Enter/Space opens the detail view).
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
- Frontmatter block descriptions (`description: |` and `>-`) are unfolded into
  their text instead of being shown as the raw marker.
- Changing a filter clears the selection, batch buttons disable when the
  selection has no eligible row, and a failed trash read shows an error instead
  of "the trash is empty".
- English and Simplified Chinese UI, one original SVG icon, no runtime
  dependencies.
