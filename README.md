# dsh-skills-atlas

Every skill a DeepSeek Harness installation can reach, in one page — plus the two
operations the built-in registry deliberately does not offer: **turn one off**
and **delete one you installed**.

![Skills atlas icon](icon.svg)

## Why another skills panel

DSH keeps a read-only skill registry: providers list and load skills, nothing
writes. That is the right default for the registry, but the day-to-day needs —
"turn this one off for a while", "I don't use this anymore", "which skills is my
*web* profile actually carrying?" — end up as manual file operations or as
guesses.

This plugin closes that gap with the official seams only (`ctx.skills`,
`ctx.webServer`), no patched DSH and no shadow state:

- **One inventory across profiles.** The page merges the registry with a direct
  sweep of the four skill roots and of every profile's npm packages, so bundled,
  user, workspace and external skills appear side by side with their owning
  profile. A package sweep stops at one nested level and skips `examples`,
  `demo`, `samples` and `fixtures`, so demo personas are not presented as
  installed skills.
- **Disable in place.** Turning a skill off renames `SKILL.md` to
  `SKILL.md.disabled`. Nothing moves, no sidecar file records intent, and
  re-enabling is the inverse rename. The filesystem provider notices the change
  and re-discovers the catalog on its own.
- **Delete into a restorable trash.** Deleting a skill you installed moves the
  entry into `$DSH_HOME/.skills-atlas/trash/<id>/`, with its original path and
  deletion time in `meta.json`. The trash view restores one entry or all of
  them, refuses to overwrite an occupied original path, and can be emptied for
  good; the newest 50 entries are kept.
- **Edit with validation.** The detail view edits the instruction file and
  validates the frontmatter (`name` kebab-case, non-empty `description`) before
  an atomic write.

## Install

```sh
dsh plugin --profile desktop add dsh-skills-atlas
```

Or install a local checkout through the same command:

```sh
dsh plugin --profile desktop add D:\path\to\dsh-skills-atlas
```

Restart the app once, then open **Skills** in the left sidebar. Requires DSH
`^0.2.3-alpha.2` (declared in `engines.dsh`).

## What the page shows

| Column | Meaning |
| --- | --- |
| Name / description | From the skill's frontmatter; a ⚠ badge counts spec problems |
| Profile / scope | `User`, `Workspace`, `Plugin` (bundled), `External` (inside a profile's npm package), and the owning profile (`desktop`, `web`, `headless`, or `Shared`) |
| State | `Enabled`, or `Disabled` when only `SKILL.md.disabled` exists |
| Actions | Disable/enable and delete inline, everything else behind `…` |

The `…` row menu holds the full action set for that row: view, edit (only where
the file is writable), disable/enable, copy path, show in folder, hide in list,
and delete (only on user-level skills). In a narrow window the inline
disable/delete buttons collapse into that same menu, so nothing becomes
unreachable.

Select rows with the checkbox column to disable, enable or delete several at
once; the bulk bar runs one request and reports how many succeeded, and it only
touches the selected rows that are still visible under the current filters. The
⚠ badge opens a tooltip with the problems found (missing frontmatter, non-kebab
name, name/folder mismatch, missing or very short description, symbolic link),
and a chip filters to only the entries with problems.

Hiding is a browser-local view preference kept in `localStorage`, not a disk
change; hidden entries are listed in a small bar above the table with a
one-click clear. Table rows are keyboard focusable and Enter or Space opens the
detail view.

Filters live behind one **Filter** button: scope, state, and a "problems only"
shortcut. Search covers name, description, path, profile and source; the list is
always sorted by name. The button shows how many filters are active, the panel
closes on an outside click or Escape, and **Reset** clears them all.
Rows survive in a virtualised table, so a few hundred entries still scroll
smoothly.

## Safety model

- **Writes are confined.** Every mutation resolves to an entry that is a direct
  child of one of the four skill roots (`$DSH_HOME/skills`, `~/.agents/skills`,
  `<workspace>/.dsh/skills`, `<workspace>/.agents/skills`) or to a skill file
  inside a profile package. Symbolic links and junctions are listed but
  read-only.
- **Requests are loopback-only.** Mutation routes reject non-loopback hosts,
  non-POST methods, foreign `Origin` headers, non-JSON bodies and requests that
  lack the `x-dsh-skills-atlas: 1` header. The page is the only client.
- **Deletion is user-scoped.** Workspace skills belong to their repository and
  bundled skills live in the app archive; both stay read-only here.
- **Nothing is collected.** No network calls, no telemetry, no background work.
  Disabling an external package skill renames a file inside `node_modules`; a
  reinstall or upgrade of that package may undo it, which is why the page says
  so.
- **Reveal only starts the platform file manager** (`explorer /select`, `open -R`,
  `xdg-open`) for a path that already belongs to a known root; nothing else is
  executed.

## Routes

| Route | Purpose |
| --- | --- |
| `GET /skills-atlas/skills` | Merged inventory plus per-profile counts |
| `GET /skills-atlas/skill?path=&name=&cwd=` | One instruction file, or one registry skill |
| `GET /skills-atlas/trash` | Trash entries, newest first |
| `POST /skills-atlas/toggle` | `{ path, disable }` — rename the instruction file |
| `POST /skills-atlas/delete` | `{ path }` — user-installed entries only |
| `POST /skills-atlas/restore` | `{ id }` — move a trash entry back |
| `POST /skills-atlas/content` | `{ path, content }` — validated atomic write |
| `POST /skills-atlas/batch` | `{ action, paths }` — up to 200 entries, per-path results |
| `POST /skills-atlas/reveal` | `{ path }` — ask the OS file manager to show the entry |
| `POST /skills-atlas/trash-empty` | Drop every trash entry for good |

## Development

```sh
node --check index.js && node --check client.js
node --test
npm pack --dry-run
```

The test suite covers frontmatter parsing and validation, the inventory sweep,
disable/enable round-trips (directory and flat-file skills), symlink refusal,
trash and restore, edit validation, and every route including its request
guards. It runs without DSH: the route tests apply the plugin to a fake context.

## Compatibility

- DSH `^0.2.3-alpha.2`; Node `>= 20`.
- Tested on Windows. The host half uses `node:` builtins and path helpers, so it
  should behave on macOS and Linux; the trash and rename paths are
  platform-neutral.
- Runtime dependencies: none.

### Version matrix

| DSH | Plugin | Notes |
| --- | --- | --- |
| `0.2.3-alpha.2` | `0.1.x` | Verified on the packaged Desktop app and the Web client. |
| older `0.2.x` | — | `engines.dsh` refuses them: the Client slot ids this page uses may differ. |

`engines.dsh` alone decides compatibility; the plugin declares no DSH peer
dependencies.

## License

MIT. Not affiliated with DeepSeek; "DeepSeek" and its marks belong to their owner.