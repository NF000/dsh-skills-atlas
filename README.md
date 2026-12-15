# dsh-skills-atlas

A small Skills manager for DeepSeek Harness. Open the Skills page to list the
user-level and workspace-level skills on this machine, search them, disable or
enable them, and permanently delete skills you installed yourself.

![Skills icon](icon.svg)

## What it does

- **Lists the skills you can manage.** It reads the user skill roots
  (`$DSH_HOME/skills`, `~/.agents/skills`) and the same pair under every
  registered workspace, including the default working directory. Directory
  skills (`SKILL.md`) and flat-file skills (`<name>.md`) are both listed, and
  a disabled entry is still shown as `SKILL.md.disabled` / `<name>.md.disabled`.
- **Disable and enable in place.** This only renames the instruction file:
  `SKILL.md` ⇄ `SKILL.md.disabled`. Nothing moves, no sidecar file records
  intent, and re-enabling is the inverse rename. The filesystem provider
  rediscovers the skill on its own.
- **Delete permanently.** Deleting a user-installed skill removes its whole
  directory or flat file after confirmation. This cannot be undone. Workspace
  skills, plugin-bundled skills and npm package skills cannot be deleted here.
- **Search.** Match a skill by name, description or workspace name.
- **Read-only links.** Symbolic links and junctions are listed but never
  written or deleted.

This is deliberately a management page, not an inventory. It does not edit or
display `SKILL.md` content, batch operations, keep a trash/restore bin, open a
file manager, copy paths, hide rows, filter by scope/state, or scan
plugin-bundled skills, npm packages or other DSH profiles.

## Install

```sh
dsh plugin --profile desktop add dsh-skills-atlas
```

Or install a local checkout through the same command:

```sh
dsh plugin --profile desktop add D:\path\to\dsh-skills-atlas
```

Restart the app once, then open **Skills** in the left sidebar. Requires DSH
`^0.3.0-rc.1` (declared in `engines.dsh`).

## The page

| Column | Meaning |
| --- | --- |
| Name | The frontmatter `name`, falling back to the entry name |
| Description | The frontmatter `description` |
| Scope | `User` or `Workspace`; workspace rows also show the workspace folder |
| State | `Enabled`, or `Disabled` when only the `.disabled` instruction exists |
| Actions | Enable/disable, and delete for user-level skills |

Rows are sorted by name. The search box filters the visible rows without
changing the list on disk. A workspace row can be disabled or enabled, but not
deleted: workspace skills belong to their repository. A symbolic-link entry has
no actions.

## Safety model

- **Writing is confined to skill entries.** Every mutation resolves to a skill
  entry directly inside one of the user or workspace skill roots. Symbolic
  links and junctions are listed but read-only.
- **Deletion is user-scoped.** Workspace skills belong to their repository and
  stay read-only for deletion. Only user-level entries can be permanently
  removed.
- **Write requests are loopback-only.** The two mutation routes reject
  non-loopback hosts, non-POST methods, foreign `Origin` headers, non-JSON
  bodies and requests without `x-dsh-skills-atlas: 1`.
- **Nothing else runs.** No network calls, telemetry, background jobs, file
  manager launches or shell commands. The browser page is the only client.

## Routes

| Route | Purpose |
| --- | --- |
| `GET /skills-atlas/skills` | List user and workspace skill entries |
| `POST /skills-atlas/toggle` | `{ path, disable }` — rename the instruction file |
| `POST /skills-atlas/delete` | `{ path }` — permanently delete a user-level entry |

## Development

```sh
node --check index.js && node --check client.js
node --test
npm pack --dry-run
```

The test suite covers frontmatter parsing, the skill-root sweep, enable/disable
round-trips for directory and flat-file skills, permanent deletion, symlink
refusal, and all three routes including their request guards. It runs without
DSH: the route tests apply the plugin to a fake context.

## Compatibility

- DSH `^0.3.0-rc.1`; Node `>= 20`.
- Tested on Windows. The host half uses `node:` builtins and path helpers, so it
  should behave on macOS and Linux; the rename and delete paths are
  platform-neutral.
- Runtime dependencies: none.

### Version matrix

| DSH | Plugin | Notes |
| --- | --- | --- |
| `0.3.0-rc.1` | `0.2.1` | Current; success messages disappear after a few seconds. |
| `0.3.0-rc.1` | `0.2.0` | First simplified Skills manager. |
| `0.3.0-rc.1` | `0.1.1` | Previous release with the larger atlas scope. |
| `0.2.3-alpha.2` | `0.1.0` | Original release, written against that version. |
| older `0.2.x` | — | `engines.dsh` refuses them: the Client slot ids this page uses may differ. |

`engines.dsh` alone decides compatibility; the plugin declares no DSH peer
dependencies.

## License

MIT. Not affiliated with DeepSeek; "DeepSeek" and its marks belong to their owner.
