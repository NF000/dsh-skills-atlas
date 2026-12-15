# dsh-skills-atlas（Skills 管理）

一个简洁的 DeepSeek Harness Skills 管理页：列出用户级和工作区级 skill，支持搜索、启用/停用，以及永久删除用户自己安装的 skill。

![Skills 图标](icon.svg)

## 做什么

- **只列出可管理的 skill。** 读取用户级技能根目录（`$DSH_HOME/skills`、`~/.agents/skills`）和每个已登记工作区下的同名目录，默认工作目录也会包含在内。目录型 skill（`SKILL.md`）和单文件 skill（`<name>.md`）都会列出；已停用的条目仍会显示为 `SKILL.md.disabled` / `<name>.md.disabled`。
- **原地启用/停用。** 只改指令文件名：`SKILL.md` ⇄ `SKILL.md.disabled`。不移动目录，不写侧车状态文件，恢复就是反向改名；文件系统 provider 会自行重新发现。
- **永久删除。** 删除用户级 skill 时会先确认，然后移除整个目录或单文件，无法恢复。工作区级、插件包内置和 npm 包内的 skill 在这里不能删除。
- **搜索。** 可按名称、描述或工作区名匹配。
- **符号链接只读。** 符号链接 / junction 会列出来，但不会写入或删除。

这个插件刻意保持为一个管理页，而不是技能盘点器。它不查看或编辑 `SKILL.md` 内容、不批量操作、没有回收站和恢复、不在文件夹中显示、不复制路径、不隐藏行、不提供作用域/状态筛选，也不扫描插件包内置 skill、npm 包或其他 DSH 档案。

## 安装

```sh
dsh plugin --profile desktop add dsh-skills-atlas
```

本地目录也可以：

```sh
dsh plugin --profile desktop add D:\path\to\dsh-skills-atlas
```

装完重启一次，左侧栏出现 **Skills**。要求 DSH `^0.3.0-rc.1`（写在 `engines.dsh`）。

## 页面

| 列 | 含义 |
| --- | --- |
| 名称 | frontmatter 的 `name`，没有时用条目名称 |
| 描述 | frontmatter 的 `description` |
| 作用域 | `用户级` 或 `工作区级`；工作区条目还会显示工作区文件夹名 |
| 状态 | `启用`，或只剩 `.disabled` 指令文件时的 `已停用` |
| 操作 | 启用/停用；用户级条目还有删除 |

列表固定按名称排序。搜索框只过滤当前显示的行，不改磁盘。工作区级 skill 可以启用/停用，但不能删除——它们属于仓库。符号链接条目没有操作按钮。

## 安全边界

- **写入范围限定在 skill 条目。** 每个写操作都会解析到用户级或工作区级技能根目录的直接子项。符号链接 / junction 只列出、不修改。
- **删除只限用户级。** 工作区 skill 属于仓库，保持只读；只有用户级条目可以永久删除。
- **写路由只接受本地回环。** 两个写路由会拒绝非回环 Host、非 POST、跨站 `Origin`、非 JSON 请求体，以及缺少 `x-dsh-skills-atlas: 1` 头的请求。
- **不执行其他动作。** 不联网、不采集、没有后台任务，也不启动文件管理器或 shell 命令；浏览器页面是唯一客户端。

## 路由

| 路由 | 作用 |
| --- | --- |
| `GET /skills-atlas/skills` | 列出用户级和工作区级 skill 条目 |
| `POST /skills-atlas/toggle` | `{ path, disable }` — 改指令文件名以停用/启用 |
| `POST /skills-atlas/delete` | `{ path }` — 永久删除用户级条目 |

## 开发

```sh
node --check index.js && node --check client.js
node --test
npm pack --dry-run
```

测试覆盖 frontmatter 解析、技能根扫描、目录/单文件两种形态的启用停用往返、永久删除、符号链接拒绝，以及三个路由（含请求闸门）。不需要 DSH：路由测试把插件挂到假上下文上跑。

## 兼容性

- DSH `^0.3.0-rc.1`；Node `>= 20`。
- 在 Windows 上验证；宿主端只用 `node:` 内置模块与路径工具，macOS / Linux 理论上一致。
- 运行时依赖：无。

### 版本矩阵

| DSH | 插件 | 说明 |
| --- | --- | --- |
| `0.3.0-rc.1` | `0.2.1` | 当前版本；成功提示几秒后自动消失 |
| `0.3.0-rc.1` | `0.2.0` | 精简后的首个 Skills 管理页 |
| `0.3.0-rc.1` | `0.1.1` | 上一版，包含完整的技能盘点功能 |
| `0.2.3-alpha.2` | `0.1.0` | 首版，针对该版本开发 |
| 更早的 `0.2.x` | — | `engines.dsh` 会拒绝：本页用到的 Client slot id 可能不同 |

兼容性只由 `engines.dsh` 决定，插件不声明 DSH peer 依赖。

## 许可

MIT。非 DeepSeek 官方产品；DeepSeek 及其标识归其所有者。
