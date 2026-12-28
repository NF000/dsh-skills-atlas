# dsh-skills-atlas

**English** | [简体中文](README.zh.md)

[![CI](https://github.com/NF000/dsh-skills-atlas/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NF000/dsh-skills-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.3.x%20%7C%200.4.x-4f6ef7)](package.json)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-339933)](package.json)
[![npm](https://img.shields.io/npm/v/dsh-skills-atlas.svg)](https://www.npmjs.com/package/dsh-skills-atlas)

![dsh-skills-atlas icon](icon.svg)

**A small, focused Skills manager for DeepSeek Harness.**

`dsh-skills-atlas` is a local plugin for DeepSeek Harness (DSH). It adds a **Skills** panel to the sidebar, lists the user-level and workspace-level skills on the machine, and lets you search, enable or disable, and permanently delete user-installed skills. It is intentionally smaller than a full skill inventory: no file editing, trash, or cross-profile scanning.

> [!WARNING]
> Deleting a user-installed skill permanently removes its directory or flat file. There is no trash and no undo.

## Screenshots

![The Skills management page in DeepSeek Harness](docs/screenshots/skills-overview.png)

The Skills page lists user-level and workspace-level skills, with search, enable/disable, and delete actions.

## Features

- **Lists manageable skills only.** Reads the user skill roots (`$DSH_HOME/skills`, `~/.agents/skills`) and the same pair under every directory in each registered workspace's default environment, including the default working directory. Directory skills (`SKILL.md`) and flat-file skills (`<name>.md`) are listed; a disabled entry is still shown as `SKILL.md.disabled` / `<name>.md.disabled`.
- **Enable and disable in place.** Renames only the instruction file: `SKILL.md` ⇄ `SKILL.md.disabled`. Nothing moves, no sidecar file records intent, and re-enabling is the inverse rename. The filesystem provider rediscovers the skill on its own.
- **Permanent delete for user-installed skills.** After a confirmation, the whole skill directory or flat file is removed. Workspace skills, plugin-bundled skills and npm package skills cannot be deleted here.
- **Search.** Filter the visible rows by skill name, description or workspace name.
- **Read-only links.** Symbolic links and junctions are listed but never written or deleted.
- **Quiet feedback.** Enable, disable and delete success messages appear as a bottom-right toast and disappear after three seconds; errors stay inline until the next action.

## Install

Requires DSH `^0.3.0-rc.1 || ^0.4.0-rc.1` and Node.js `>= 20`.

From npm:

```sh
dsh plugin --profile desktop add dsh-skills-atlas
```

Use your own profile name instead of `desktop` if needed (for example, `web`).

Or from a checkout:

```sh
git clone https://github.com/NF000/dsh-skills-atlas.git
dsh plugin --profile desktop add ./dsh-skills-atlas
```

Or point at an existing checkout:

```sh
dsh plugin --profile desktop add D:\path\to\dsh-skills-atlas
```

Restart DSH, then open **Skills** in the left sidebar.

## The page

| Column | Meaning |
| --- | --- |
| Name | The frontmatter `name`, falling back to the entry name |
| Description | The frontmatter `description` |
| Scope | `User` or `Workspace`; workspace rows also show the workspace folder |
| State | `Enabled`, or `Disabled` when only the `.disabled` instruction exists |
| Actions | Enable/disable, plus delete for user-level skills |

Rows are sorted by name. The search box filters the visible rows without changing anything on disk.

- A **workspace** skill can be enabled or disabled, but not deleted: workspace skills belong to their repository.
- A **symbolic-link** entry is read-only and has no action buttons.
- A **user-level** skill can be permanently deleted after a confirmation dialog that names the skill and shows its path.

## What it does not do

This is deliberately a management page rather than an inventory or editor. It does not:

- view or edit `SKILL.md` content;
- batch actions, restore deleted skills, or keep a trash;
- open a file manager, copy paths, hide rows, or filter by scope/state;
- scan plugin-bundled skills, npm packages or other DSH profiles;
- register context-menu, agent-tool or background entries.

The 0.1.x line had the larger inventory/editor/trash scope; 0.2.0 reduced the project to this focused manager.

## Safety

- **Writes are confined to skill entries.** Every mutation resolves to an entry directly inside one of the user or workspace skill roots. Symbolic links and junctions are listed but read-only.
- **Deletion is user-scoped.** Workspace skills belong to their repository and stay read-only for deletion. Only user-level entries can be permanently removed.
- **Write requests are loopback-only.** The two mutation routes reject non-loopback hosts, non-POST methods, foreign `Origin` headers, non-JSON bodies, and requests without `x-dsh-skills-atlas: 1`.
- **Nothing else runs.** No network calls, telemetry, background jobs, file-manager launches or shell commands. The browser page is the only client.

## How it works

The Host half is a Cordis plugin that injects the shipped `webServer` service and, when available, the workspace services that provide the current and registered workspace directories. It scans only those skill roots and registers the three routes below. Toggles and deletes share one serialized queue.

The Client half registers a `main` panel with key `skills-atlas` and a `sidebar.panellist` row with id `skills-atlas`. It does not use the `ctx.skills` registry or scan plugin/npm packages. No DSH files are patched.

## Routes

| Method | Route | Request body | Purpose |
| --- | --- | --- | --- |
| `GET` | `/skills-atlas/skills` | — | List user and workspace skill entries |
| `POST` | `/skills-atlas/toggle` | `{ "path": "<path>", "disable": true }` | Rename the instruction file to disable or enable |
| `POST` | `/skills-atlas/delete` | `{ "path": "<path>" }` | Permanently delete a user-level entry |

Write routes require loopback access, a same-origin POST, `content-type: application/json`, and the `x-dsh-skills-atlas: 1` header.

## Compatibility

- DSH `^0.3.0-rc.1 || ^0.4.0-rc.1`; tested with DSH `0.3.0-rc.2` and `0.4.0-rc.1` on Windows.
- Node.js `>= 20`.
- Runtime dependencies: none. The Host uses Node built-ins; the Client uses the Host-provided React.
- The path helpers are platform-neutral, so macOS and Linux should behave the same; Windows is the tested platform.

| Plugin | DSH | Scope |
| --- | --- | --- |
| `0.2.2` | `^0.3.0-rc.1 \|\| ^0.4.0-rc.1` | DSH 0.4 workspace-environment support |
| `0.2.1` | `^0.3.0-rc.1` | Current simple Skills manager |
| `0.2.0` | `^0.3.0-rc.1` | First simplified manager |
| `0.1.1` | `^0.3.0-rc.1` | Earlier larger inventory/editor/trash scope |
| `0.1.0` | `^0.2.3-alpha.2` | Initial release |

See [CHANGELOG.md](CHANGELOG.md) for the detailed history.

## Development

```sh
npm run verify
```

The test suite covers frontmatter parsing, the skill-root sweep, enable/disable round-trips for directory and flat-file skills, permanent deletion, symlink refusal, all three routes including their request guards, and the Client page/sidebar registration. The Host tests run without DSH: they apply the plugin to a fake context.

## Contributing

Issues and pull requests are welcome. Run `npm run verify` before opening a PR, and describe the DSH version and platform you tested.

## AI / LLM index

A concise machine-readable overview for AI assistants and search tools is available in [llms.txt](llms.txt).

## Related

- [dsh-delete-center](https://github.com/NF000/dsh-delete-center) — user-confirmed permanent deletion of DSH sessions and workspaces.

## License

[MIT](LICENSE). Not affiliated with DeepSeek; "DeepSeek" and its marks belong to their owner.

## Listing authorization

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display plugin information on that site.
