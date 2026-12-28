# dsh-skills-atlas

[English](README.md) | **简体中文**

[![CI](https://github.com/NF000/dsh-skills-atlas/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NF000/dsh-skills-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.3.x%20%7C%200.4.x-4f6ef7)](package.json)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-339933)](package.json)
[![npm](https://img.shields.io/npm/v/dsh-skills-atlas.svg)](https://www.npmjs.com/package/dsh-skills-atlas)

![dsh-skills-atlas 图标](icon.svg)

**一个简洁、专注于管理的 DeepSeek Harness Skills 插件。**

`dsh-skills-atlas` 是 DeepSeek Harness（DSH）的一个本地插件。它在侧栏增加一个 **Skills** 面板，列出机器上的用户级和工作区级 skill，支持搜索、启用/停用，以及永久删除用户自己安装的 skill。它刻意不做成完整的技能盘点器：不编辑文件，没有回收站，也不扫描其他档案。

> [!WARNING]
> 删除用户级 skill 会永久移除整个目录或单文件，没有回收站，也无法撤销。

## 界面截图

![DeepSeek Harness 中的 Skills 管理页](docs/screenshots/skills-overview.png)

Skills 管理页：用户级和工作区级 skill 一览，支持搜索、启停与删除。

## 功能

- **只列出可管理的 skill。** 读取用户级技能根目录（`$DSH_HOME/skills`、`~/.agents/skills`）以及每个已登记工作区默认环境列出的每个目录下的同名目录；默认工作目录也会包含在内。目录型 skill（`SKILL.md`）和单文件 skill（`<name>.md`）都会列出；已停用的条目仍会显示为 `SKILL.md.disabled` / `<name>.md.disabled`。
- **原地启用/停用。** 只改指令文件名：`SKILL.md` ⇄ `SKILL.md.disabled`。不移动目录，不写侧车状态文件，恢复就是反向改名；文件系统 provider 会自行重新发现。
- **永久删除用户级 skill。** 确认后移除整个 skill 目录或单文件。工作区级、插件包内置和 npm 包内的 skill 在这里不能删除。
- **搜索。** 按 skill 名称、描述或工作区名过滤当前显示的行。
- **符号链接只读。** 符号链接 / junction 会列出来，但不会写入或删除。
- **轻量反馈。** 启用、停用和删除的成功提示显示在右下角，3 秒后自动消失；错误提示保留在页面上，直到下一次操作。

## 安装

需要 DSH `^0.3.0-rc.1 || ^0.4.0-rc.1` 和 Node.js `>= 20`。

从 npm 安装：

```sh
dsh plugin --profile desktop add dsh-skills-atlas
```

如果 `desktop` 不是你的 profile 名，换成实际名称即可（例如浏览器版用 `web`）。

或者从源码目录安装：

```sh
git clone https://github.com/NF000/dsh-skills-atlas.git
dsh plugin --profile desktop add ./dsh-skills-atlas
```

或者指向已有的本地目录：

```sh
dsh plugin --profile desktop add D:\path\to\dsh-skills-atlas
```

重启 DSH，左侧栏会出现 **Skills**。

## 页面

| 列 | 含义 |
| --- | --- |
| 名称 | frontmatter 的 `name`，没有时用条目名称 |
| 描述 | frontmatter 的 `description` |
| 作用域 | `用户级` 或 `工作区级`；工作区条目还会显示工作区文件夹名 |
| 状态 | `启用`，或只剩 `.disabled` 指令文件时的 `已停用` |
| 操作 | 启用/停用；用户级条目还有删除 |

列表固定按名称排序。搜索框只过滤当前显示的行，不修改磁盘。

- **工作区级** skill 可以启用或停用，但不能删除：它们属于仓库。
- **符号链接**条目只读，没有操作按钮。
- **用户级** skill 可以在确认框中永久删除；确认框会显示名称和路径。

## 它不做什么

这个插件刻意保持为一个管理页，而不是技能盘点器或编辑器。它不：

- 查看或编辑 `SKILL.md` 内容；
- 批量操作、恢复已删除 skill，或保留回收站；
- 在文件夹中显示、复制路径、隐藏行，或按作用域/状态筛选；
- 扫描插件包内置 skill、npm 包或其他 DSH 档案；
- 注册右键菜单、智能体工具或后台任务。

0.1.x 系列包含完整的技能盘点、编辑器与回收站功能；0.2.0 起精简为现在这个专注的管理页。

## 安全边界

- **写入范围限定在 skill 条目。** 每个写操作都会解析到用户级或工作区级技能根目录的直接子项。符号链接 / junction 只列出、不修改。
- **删除只限用户级。** 工作区 skill 属于仓库，保持只读；只有用户级条目可以永久删除。
- **写路由只接受本地回环。** 两个写路由会拒绝非回环 Host、非 POST、跨站 `Origin`、非 JSON 请求体，以及缺少 `x-dsh-skills-atlas: 1` 头的请求。
- **不执行其他动作。** 不联网、不采集、没有后台任务，也不启动文件管理器或 shell 命令；浏览器页面是唯一客户端。

## 实现方式

Host 半侧是一个 Cordis 插件，注入 DSH 自带的 `webServer` 服务，并在可用时注入提供当前及已登记工作区目录的 workspace 服务。它只扫描这些技能根目录，注册下面的三个路由。启用/停用和删除共用一条串行队列。

Client 半侧注册一个 key 为 `skills-atlas` 的 `main` 面板，以及一个 id 为 `skills-atlas` 的 `sidebar.panellist` 行。它不使用 `ctx.skills` 注册表，也不扫描插件包或 npm 包。没有修改 DSH 源码。

## 路由

| 方法 | 路由 | 请求体 | 作用 |
| --- | --- | --- | --- |
| `GET` | `/skills-atlas/skills` | — | 列出用户级和工作区级 skill 条目 |
| `POST` | `/skills-atlas/toggle` | `{ "path": "<path>", "disable": true }` | 改指令文件名以停用或启用 |
| `POST` | `/skills-atlas/delete` | `{ "path": "<path>" }` | 永久删除用户级条目 |

写路由要求回环访问、同源 POST、`content-type: application/json`，以及 `x-dsh-skills-atlas: 1` 请求头。

## 兼容性

- DSH `^0.3.0-rc.1 || ^0.4.0-rc.1`；已在 Windows 上以 DSH `0.3.0-rc.2` 和 `0.4.0-rc.1` 验证。
- Node.js `>= 20`。
- 运行时依赖：无。Host 使用 Node 内置模块；Client 使用宿主提供的 React。
- 路径工具与平台无关，macOS / Linux 理论上一致；Windows 是实际测试平台。

| 插件 | DSH | 范围 |
| --- | --- | --- |
| `0.2.2` | `^0.3.0-rc.1 \|\| ^0.4.0-rc.1` | 适配 DSH 0.4 的工作区环境 |
| `0.2.1` | `^0.3.0-rc.1` | 当前精简版 Skills 管理页 |
| `0.2.0` | `^0.3.0-rc.1` | 首个精简版管理页 |
| `0.1.1` | `^0.3.0-rc.1` | 之前包含完整技能盘点/编辑/回收站的范围 |
| `0.1.0` | `^0.2.3-alpha.2` | 首版 |

完整历史见 [CHANGELOG.md](CHANGELOG.md)。

## 开发

```sh
npm run verify
```

测试覆盖 frontmatter 解析、技能根扫描、目录/单文件两种形态的启用停用往返、永久删除、符号链接拒绝、三个路由（含请求闸门），以及 Client 的页面和侧栏注册。Host 测试不需要 DSH：它们把插件挂到假上下文上运行。

## 贡献

欢迎提交 issue 和 pull request。提交 PR 前请运行 `npm run verify`，并说明你使用的 DSH 版本和平台。

## AI / LLM 索引

供 AI 助手和搜索工具读取的简明信息位于 [llms.txt](llms.txt)。

## 相关插件

- [dsh-delete-center](https://github.com/NF000/dsh-delete-center)：在用户确认后永久删除 DSH 会话和工作区。

## 许可证

[MIT](LICENSE)。非 DeepSeek 官方产品；DeepSeek 及其标识归其所有者。

## 收录授权

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
