# Skills manager

A small page for turning skills off and deleting the ones you installed.

## What it adds

A **Skills** row in the left sidebar and a page that lists the user-level and
workspace-level skill roots:

- `$DSH_HOME/skills` and `~/.agents/skills`;
- `.dsh/skills` and `.agents/skills` under every registered workspace.

Each row shows its name, description, scope, state and the two possible actions.
Search filters the visible rows by name, description or workspace. Rows are
sorted by name.

## What the actions touch

| Action | Effect on disk |
| --- | --- |
| Disable | Renames `SKILL.md` to `SKILL.md.disabled`; a flat-file skill renames `<name>.md` instead |
| Enable | The inverse rename |
| Delete | Permanently removes a user-level directory or flat file after confirmation |

There is no trash and no undo. Workspace skills can be enabled or disabled but
not deleted: they belong to their repository. Symbolic links and junctions are
listed read-only.

## Out of scope

The page does not view or edit `SKILL.md`, batch actions, restore deleted
entries, open a file manager, copy paths, hide rows, filter by scope/state, or
scan plugin-bundled skills, npm packages or other DSH profiles. The Host reads
only the user and workspace skill roots.

## Limits

- The two mutation routes reject non-loopback hosts, non-POST methods, foreign
  `Origin` headers, non-JSON bodies and requests without
  `x-dsh-skills-atlas: 1`.
- Delete is permanent and only available for user-level skills.
- Symbolic links and junctions are listed but never changed.
- No network requests, telemetry, background jobs or shell commands.
