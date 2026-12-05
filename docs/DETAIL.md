# Skills atlas

Inventory every skill a DSH installation can reach, then act on the ones you own.

## What it adds

A **Skills** row in the left sidebar and a page that lists skills from four
places at once:

- the four skill roots (`$DSH_HOME/skills`, `~/.agents/skills`, and the same
  pair under every registered workspace);
- the registry catalog, which also covers bundled and runtime skills;
- every profile's npm packages, marked **External** and tagged with the profile
  that owns them.

Each row shows the skill's name, description, profile and scope, its state, and
its actions. Search covers name, description, path, profile and source; chips
filter by scope and state; a picker filters by profile; a sort control orders by
name, state or profile.

## Actions and what they touch

| Action | Effect on disk |
| --- | --- |
| View | Reads the instruction file, or falls back to the registry body for bundled skills |
| Edit | Validates the frontmatter and atomically replaces the instruction file |
| Disable | Renames `SKILL.md` to `SKILL.md.disabled`; a flat-file skill renames `<name>.md` instead |
| Enable | The inverse rename |
| Delete | Moves a user-installed entry into `$DSH_HOME/.skills-atlas/trash/<id>/` |
| Restore | Moves a trash entry back to the path recorded in its `meta.json` |
| Batch | The same disable/enable/delete over selected rows, at most 200 paths per request |
| Restore all | Restores every trash entry whose original path is still free |
| Empty trash | Deletes every trash entry for good, after confirmation |
| Copy path | Copies the entry path to the clipboard; no disk change |
| Show in folder | Opens the platform file manager at the entry; no disk change |
| Hide in list | Nothing: a browser-local filter for this page |

## Problems it reports

Rows carry a warning badge when the entry would be ignored or mis-described by
the registry: missing or unparsable frontmatter, a name that is not kebab-case,
a name that differs from the folder, a missing or very short description, and
symbolic links. The badge tooltip lists them and a chip filters the table down
to those rows.

## Limits worth knowing

- Bundled skills live inside the application archive and are read-only here.
- Skills owned by a workspace are read-only here: they belong to their
  repository, so they should move with git rather than with a GUI click.
- External skills are files inside a profile's `node_modules`. Disabling them
  renames a file there; reinstalling or upgrading that package can restore it.
- Symbolic links and junctions are listed but never written.
- Only the newest 50 trash entries are kept.
- The page needs at least one reachable workspace for workspace-scoped rows; the
  user and package roots are read regardless.

## Privacy

No network requests, no telemetry, no background jobs. The only writes are the
ones listed above, and every one of them runs after the request passed the
loopback, origin, method, content-type and custom-header checks.
