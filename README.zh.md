# dsh-skills-atlas（Skills 图鉴）

把一台机器上所有能被 DeepSeek Harness 读到的 skill 汇成一页，并补上注册表故意不提供的两个操作：**关掉一个**、**删掉自己装的那个**。

![Skills atlas](icon.svg)

## 为什么还要一个技能面板

DSH 的技能注册表是只读的：provider 只负责列举和加载，没有写入路径。这个设计对注册表是对的，但日常那几件事——「这个先关一阵」「这个不用了」「我 web 档案里到底带了哪些技能」——最后都变成手动搬文件或者靠猜。

这个插件只用官方接口（`ctx.skills`、`ctx.webServer`），不改 DSH、不引入影子状态：

- **跨档案统一盘点**：注册表 + 四个技能根 + 每个档案的 npm 包，内置、用户、工作区、外部库并在同一张表里，标注所属档案。包内扫描最多下探一层，并跳过 `examples`、`demo`、`samples`、`fixtures`，示例人设不会被当成已安装技能。
- **原地停用**：把 `SKILL.md` 改名为 `SKILL.md.disabled`。不移动目录、不写侧车状态文件，恢复就是反向改名；文件系统 provider 会自行重新发现。
- **删除进可恢复回收站**：删除用户自己装的技能时，整项移入 `$DSH_HOME/.skills-atlas/trash/<id>/`，原始路径与删除时间写在 `meta.json`；回收站页可单条恢复或全部恢复，原位置被占用会拒绝，也可一次性清空；只保留最近 50 条。
- **校验后编辑**：详情页可编辑指令文件，写盘前校验 frontmatter（`name` 必须 kebab-case、`description` 非空），原子写入。

## 安装

```sh
dsh plugin --profile desktop add dsh-skills-atlas
```

本地目录同样可以：

```sh
dsh plugin --profile desktop add D:\path\to\dsh-skills-atlas
```

装完重启一次，左侧栏出现 **Skills**。要求 DSH `^0.2.3-alpha.2`（写在 `engines.dsh`）。

## 页面说明

| 列 | 含义 |
| --- | --- |
| 名称 / 描述 | 取 frontmatter；⚠ 徽章显示规格问题数量 |
| 档案 / 作用域 | `用户级`、`工作区级`、`插件包内置`、`外部库`（档案 npm 包内），并显示所属档案（desktop / web / headless / 共享） |
| 状态 | `启用`，或只剩 `SKILL.md.disabled` 时的 `已停用` |
| 操作 | 行内直接「停用/启用」与「删除」，其余收在 `…` 菜单 |

勾选复选框可以一次停用、启用或删除多条，批量条只发一次请求并报告成功/失败数量。⚠ 徽章悬停可看具体问题（缺 frontmatter、name 非 kebab、name 与目录名不一致、缺描述或描述过短、符号链接），还有一个「只看有问题的」筛选。窗口较窄时行内操作自动收进 `…` 菜单；`…` 里还提供复制路径与在文件夹中显示。

筛选全部收进一个「筛选」按钮：作用域、状态，以及「只看有问题的」快捷开关。搜索覆盖名称、描述、路径、档案和来源，列表固定按名称排序；按钮上显示当前生效的筛选数量，点击外部或按 Esc 关闭，面板里的「重置」可一次清空。隐藏项会列在表格上方的小条里，可一键清空。表格行做了 `content-visibility`，几百行也能流畅滚动。

## 安全边界

- **写入受限**：所有写操作只能落在四个技能根的直接子项（`$DSH_HOME/skills`、`~/.agents/skills`、`<工作区>/.dsh/skills`、`<工作区>/.agents/skills`），或档案 npm 包内的技能文件。符号链接 / junction 只列出、不可写。
- **只走回环**：写路由拒绝非回环 Host、非 POST、跨站 `Origin`、非 JSON 请求体，以及缺少 `x-dsh-skills-atlas: 1` 头的请求。
- **删除只限用户级**：工作区技能属于仓库，内置技能在安装包里，都保持只读。
- **不联网、不采集**：没有遥测、没有后台任务。外部库的停用会改名 `node_modules` 里的文件，重装/升级该包可能被还原，页面已标注。
- **「在文件夹中显示」只启动系统文件管理器**（`explorer /select`、`open -R`、`xdg-open`），且路径必须已属于已知技能根，不执行任何其他命令。

## 路由

| 路由 | 作用 |
| --- | --- |
| `GET /skills-atlas/skills` | 合并清单 + 各档案计数 |
| `GET /skills-atlas/skill?path=&name=&cwd=` | 读一个指令文件，或按名字读注册表技能 |
| `GET /skills-atlas/trash` | 回收站条目，最新在前 |
| `POST /skills-atlas/toggle` | `{ path, disable }` 改名停用/恢复 |
| `POST /skills-atlas/delete` | `{ path }` 仅用户级 |
| `POST /skills-atlas/restore` | `{ id }` 从回收站恢复 |
| `POST /skills-atlas/content` | `{ path, content }` 校验后原子写 |
| `POST /skills-atlas/batch` | `{ action, paths }` 最多 200 条，返回逐条结果 |
| `POST /skills-atlas/reveal` | `{ path }` 让系统文件管理器定位该条目 |
| `POST /skills-atlas/trash-empty` | 永久清空回收站 |

## 开发

```sh
node --check index.js && node --check client.js
node --test
npm pack --dry-run
```

测试覆盖 frontmatter 解析与校验、清单扫描、目录/单文件两种形态的停用往返、符号链接拒绝、回收站往返、编辑校验，以及全部路由（含请求闸门）。不需要 DSH：路由测试把插件挂到假上下文上跑。

## 兼容性

- DSH `^0.2.3-alpha.2`；Node `>= 20`。
- 在 Windows 上验证；宿主端只用 `node:` 内置模块与路径工具，macOS / Linux 理论上一致。
- 运行时依赖：无。

### 版本矩阵

| DSH | 插件 | 说明 |
| --- | --- | --- |
| `0.2.3-alpha.2` | `0.1.x` | 已在打包版 Desktop 与 Web 客户端验证 |
| 更早的 `0.2.x` | — | `engines.dsh` 会拒绝：本页用到的 Client slot id 可能不同 |

兼容性只由 `engines.dsh` 决定，插件不声明 DSH peer 依赖。

## 许可

MIT。非 DeepSeek 官方产品；DeepSeek 及其标识归其所有者。
