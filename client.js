window.__ModuleLoader__.load({
  id: 'dsh-skills-atlas',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this package. */
    const NS = 'dsh-skills-atlas'
    /** Sidebar row id and its matching `main` panel key. */
    const PANEL_ID = 'skills-atlas'
    /** Host route root registered by the Host half. */
    const API = '/skills-atlas'
    /** Header every write request must carry; the Host refuses it otherwise. */
    const WRITE_HEADER = 'x-dsh-skills-atlas'
    /** Browser-local hidden set; hiding is a view preference only. */
    const HIDDEN_KEY = 'dsh-skills-atlas-hidden-v1'
    /** Below this width the inline row actions collapse into the `…` menu. */
    const COMPACT_WIDTH = 1080

    const zh = {
      nav: 'Skills',
      title: 'Skills',
      subtitle: '共 {count} 个 · 启用 {enabled} · 停用 {disabled} · 隐藏 {hidden}',
      searchPlaceholder: '搜索名称、描述、路径或档案',
      searchLabel: '搜索 skill',
      filter: '筛选',
      filterPanel: '筛选条件',
      resetFilters: '重置',
      done: '完成',
      activeFilters: '已启用 {count} 个筛选条件',
      scopeLabel: '按作用域筛选',
      stateLabel: '按状态筛选',
      profileLabel: '按档案筛选',
      sortLabel: '排序',
      sortName: '名称',
      sortState: '状态',
      sortProfile: '档案',
      all: '全部',
      scopeUser: '用户级',
      scopeWorkspace: '工作区级',
      scopePlugin: '插件包内置',
      scopeExternal: '外部库',
      scopeOther: '其他',
      stateEnabled: '启用',
      stateDisabled: '已停用',
      shared: '共享',
      refresh: '刷新',
      back: '返回对话',
      colName: '名称',
      colDescription: '描述',
      colWhere: '档案 / 作用域',
      colState: '状态',
      colActions: '操作',
      colDeleted: '删除时间',
      loading: '正在加载 skill…',
      emptyCatalog: '当前环境未发现任何 skill。',
      emptySearch: '没有匹配当前筛选条件的 skill。',
      listError: 'skill 列表加载失败。',
      retry: '重试',
      incomplete: '部分来源读取失败，列表可能不完整。',
      edit: '编辑',
      disable: '停用',
      enable: '启用',
      remove: '删除',
      hide: '列表隐藏',
      unhide: '取消隐藏',
      showHidden: '显示已隐藏（{count}）',
      hideHidden: '收起已隐藏',
      linkBadge: '链接',
      trash: '回收站',
      trashEmpty: '回收站是空的。',
      trashTitle: '回收站',
      trashRestore: '恢复',
      trashRestoreAll: '全部恢复',
      trashPurge: '清空回收站',
      trashPurgeTitle: '清空回收站',
      trashPurgeBody: '回收站里的 {count} 个条目会被永久删除，无法恢复。',
      trashPurgeConfirm: '永久删除',
      trashPurgeDone: '已清空 {count} 个条目',
      trashAt: '删除于 {time}',
      trashOccupied: '原位置已被占用，无法恢复。',
      hintDisable: '「停用」只把 SKILL.md 改名成 SKILL.md.disabled，文件原地保留；本机所有会话都不再加载，可随时恢复。',
      hintHide: '「列表隐藏」只过滤本页这一行，不改磁盘。',
      hintExternal: '外部库来自各档案 npm 包内的 skill 文件；停用同样只改名，但升级或重装该包可能被还原。',
      hintReadonly: '插件包内置的 skill 在安装包里，只读。',
      hintDelete: '「删除」只出现在用户级 skill（~/.dsh/skills、~/.agents/skills）上；删除是移入回收站，可随时恢复。工作区级、插件包内置、外部库都不提供删除。',
      noDeletable: '当前没有用户级 skill，所以看不到「删除」按钮。把 SKILL.md 放进 ~/.dsh/skills/<名字>/ 后，那一行就会出现删除。',
      help: '操作说明',
      detailBack: '返回列表',
      detailLoading: '正在加载 SKILL.md…',
      detailError: '该文件加载失败。',
      whenToUse: '适用时机：{text}',
      workspace: '工作区：{path}',
      editTitle: '编辑 SKILL.md',
      editPlaceholder: '---\nname: my-skill\ndescription: ...\n---\n',
      save: '保存',
      saving: '保存中…',
      cancel: '取消',
      saved: '已保存：{path}',
      confirmTitle: '删除 skill',
      confirmBody: '「{name}」会移入回收站（保留最近 50 条），可随时恢复。',
      confirmDelete: '移入回收站',
      deleted: '已删除：{name}',
      undo: '撤销',
      restored: '已恢复：{path}',
      toggledOff: '已停用：{name}',
      toggledOn: '已恢复：{name}',
      failed: '操作失败：{message}',
      busy: '处理中…',
      hiddenCount: '已隐藏 {count} 个',
      hiddenClear: '清空隐藏',
      sourceLink: '符号链接，只读',
      issueFilterOnly: '只看有问题的（{count}）',
      issueNoFrontmatter: '缺少 frontmatter',
      issueMissingName: '缺少 name',
      issueInvalidName: 'name 不是 kebab-case',
      issueMissingDescription: '缺少 description',
      issueShortDescription: 'description 太短',
      issueNameMismatch: 'name 与目录名不一致',
      issueLink: '符号链接（只读）',
      selectAll: '全选',
      selectRow: '选择 {name}',
      selected: '已选 {count} 个',
      bulkDisable: '批量停用',
      bulkEnable: '批量启用',
      bulkDelete: '批量删除',
      clearSelection: '取消选择',
      bulkDone: '完成：成功 {ok} 个，失败 {failed} 个',
      menu: '更多操作',
      viewAction: '查看',
      editAction: '编辑',
      copyPath: '复制路径',
      copied: '已复制路径',
      reveal: '在文件夹中显示',
      revealed: '已在文件管理器中打开',
      compactHint: '窗口较窄，操作收进了「…」菜单。',
    }

    const en = {
      nav: 'Skills',
      title: 'Skills',
      subtitle: '{count} skills · {enabled} enabled · {disabled} disabled · {hidden} hidden',
      searchPlaceholder: 'Search name, description, path, or profile',
      searchLabel: 'Search skills',
      filter: 'Filter',
      filterPanel: 'Filter skills',
      resetFilters: 'Reset',
      done: 'Done',
      activeFilters: '{count} filters active',
      scopeLabel: 'Filter by scope',
      stateLabel: 'Filter by state',
      profileLabel: 'Filter by profile',
      sortLabel: 'Sort',
      sortName: 'Name',
      sortState: 'State',
      sortProfile: 'Profile',
      all: 'All',
      scopeUser: 'User',
      scopeWorkspace: 'Workspace',
      scopePlugin: 'Plugin',
      scopeExternal: 'External',
      scopeOther: 'Other',
      stateEnabled: 'Enabled',
      stateDisabled: 'Disabled',
      shared: 'Shared',
      refresh: 'Refresh',
      back: 'Back to chat',
      colName: 'Name',
      colDescription: 'Description',
      colWhere: 'Profile / scope',
      colState: 'State',
      colActions: 'Actions',
      colDeleted: 'Deleted',
      loading: 'Loading skills…',
      emptyCatalog: 'No skills were found in this environment.',
      emptySearch: 'No skill matches the current filters.',
      listError: 'The skill list could not be loaded.',
      retry: 'Retry',
      incomplete: 'Some sources could not be read, so this list may be incomplete.',
      edit: 'Edit',
      disable: 'Disable',
      enable: 'Enable',
      remove: 'Delete',
      hide: 'Hide',
      unhide: 'Unhide',
      showHidden: 'Show hidden ({count})',
      hideHidden: 'Hide hidden',
      linkBadge: 'Linked',
      trash: 'Trash',
      trashEmpty: 'The trash is empty.',
      trashTitle: 'Trash',
      trashRestore: 'Restore',
      trashRestoreAll: 'Restore all',
      trashPurge: 'Empty trash',
      trashPurgeTitle: 'Empty the trash',
      trashPurgeBody: 'The {count} entries in the trash are deleted for good and cannot be restored.',
      trashPurgeConfirm: 'Delete forever',
      trashPurgeDone: 'Emptied {count} entries',
      trashAt: 'Deleted {time}',
      trashOccupied: 'The original location is occupied, so it cannot be restored.',
      hintDisable: 'Disable renames SKILL.md to SKILL.md.disabled in place; no session on this machine loads it until you enable it again.',
      hintHide: 'Hide filters this row in this page only and never touches the disk.',
      hintExternal: 'External skills live inside a profile’s npm package. Disabling renames the file there, and reinstalling that package may undo it.',
      hintReadonly: 'Plugin-bundled skills live inside the app archive and are read-only.',
      hintDelete: 'Delete appears only on user-level skills (~/.dsh/skills, ~/.agents/skills); it moves them into the trash, where they can be restored. Workspace, plugin-bundled and external skills have no Delete action.',
      noDeletable: 'There is no user-level skill right now, so no row shows Delete. Add ~/.dsh/skills/<name>/SKILL.md and that row gains the action.',
      help: 'What the actions do',
      detailBack: 'Back to list',
      detailLoading: 'Loading SKILL.md…',
      detailError: 'This file could not be loaded.',
      whenToUse: 'When to use: {text}',
      workspace: 'Workspace: {path}',
      editTitle: 'Edit SKILL.md',
      editPlaceholder: '---\nname: my-skill\ndescription: ...\n---\n',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      saved: 'Saved: {path}',
      confirmTitle: 'Delete skill',
      confirmBody: '“{name}” moves into the trash (last 50 kept) and can be restored.',
      confirmDelete: 'Move to trash',
      deleted: 'Deleted: {name}',
      undo: 'Undo',
      restored: 'Restored: {path}',
      toggledOff: 'Disabled: {name}',
      toggledOn: 'Restored: {name}',
      failed: 'Action failed: {message}',
      busy: 'Working…',
      hiddenCount: '{count} hidden',
      hiddenClear: 'Clear hidden',
      sourceLink: 'Symbolic link, read-only',
      issueFilterOnly: 'Only problems ({count})',
      issueNoFrontmatter: 'Missing frontmatter',
      issueMissingName: 'Missing name',
      issueInvalidName: 'Name is not kebab-case',
      issueMissingDescription: 'Missing description',
      issueShortDescription: 'Description is very short',
      issueNameMismatch: 'Name differs from folder name',
      issueLink: 'Symbolic link (read-only)',
      selectAll: 'Select all',
      selectRow: 'Select {name}',
      selected: '{count} selected',
      bulkDisable: 'Disable selected',
      bulkEnable: 'Enable selected',
      bulkDelete: 'Delete selected',
      clearSelection: 'Clear selection',
      bulkDone: 'Done: {ok} succeeded, {failed} failed',
      menu: 'More actions',
      viewAction: 'View',
      editAction: 'Edit',
      copyPath: 'Copy path',
      copied: 'Path copied',
      reveal: 'Show in folder',
      revealed: 'Opened in the file manager',
      compactHint: 'The window is narrow, so actions live behind “…”',
    }

    const SCOPES = ['user', 'workspace', 'plugin', 'external', 'other']

    const CSS = [
      '.saw-root{height:100%;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;',
      'padding:calc(28px + var(--dsh-frame-top-clearance,0px)) 0 20px;',
      'color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-base,#fff)}',
      '.saw-inner{flex:1;min-height:0;width:100%;max-width:1180px;margin:0 auto;padding:0 24px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}',
      '.saw-head{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}',
      '.saw-title{margin:0;font-size:18px;line-height:26px;font-weight:600}',
      '.saw-sub{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}',
      '.saw-actions{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
      '.saw-btn{font:inherit;font-size:12px;line-height:18px;height:28px;padding:0 10px;border-radius:8px;cursor:pointer;',
      'color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);',
      'border:1px solid var(--dsw-alias-border-l2,#d9dde3)}',
      '.saw-btn:hover{background:var(--dsw-alias-bg-layer-2,#f3f4f6)}',
      '.saw-btn:disabled{opacity:.55;cursor:default}',
      '.saw-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}',
      '.saw-btnDanger{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 45%,transparent)}',
      '.saw-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.saw-search{font:inherit;font-size:13px;height:30px;width:auto;flex:1 1 260px;min-width:180px;max-width:100%;box-sizing:border-box;padding:0 10px;border-radius:8px;',
      'color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);',
      'border:1px solid var(--dsw-alias-border-l2,#d9dde3)}',
      '.saw-search:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}',
      '.saw-filterWrap{position:relative;display:flex;align-items:center}',
      '.saw-filterBtn{display:inline-flex;align-items:center;gap:6px}',
      '.saw-filterCount{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;',
      'font-size:10px;line-height:16px;color:#fff;background:var(--dsw-alias-brand-primary,#4f6ef7)}',
      '.saw-filterPanel{position:absolute;right:0;top:calc(100% + 8px);z-index:30;width:280px;max-height:min(560px,calc(100vh - 160px));',
      'overflow:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:12px;',
      'background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e5e7eb);box-shadow:0 16px 40px rgba(15,23,42,.18)}',
      '.saw-filterGroup{display:flex;flex-direction:column;gap:6px}',
      '.saw-filterLabel{font-size:11px;line-height:16px;font-weight:600;color:var(--dsw-alias-label-secondary,#5c6570)}',
      '.saw-filterGroup .saw-select{width:100%;box-sizing:border-box}',
      '.saw-filterFoot{display:flex;justify-content:flex-end;gap:8px;padding-top:2px}',
      '.saw-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
      '.saw-chip{font:inherit;font-size:12px;line-height:18px;height:26px;padding:0 10px;border-radius:999px;cursor:pointer;',
      'color:var(--dsw-alias-label-secondary,#5c6570);background:transparent;border:1px solid var(--dsw-alias-border-l1,#e5e7eb)}',
      '.saw-chip[data-on="true"]{color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f3f4f6);',
      'border-color:var(--dsw-alias-border-l2,#d9dde3);font-weight:600}',
      '.saw-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}',
      '.saw-select{font:inherit;font-size:12px;height:28px;padding:0 8px;border-radius:8px;color:inherit;background:var(--dsw-alias-bg-layer-1,#fff);',
      'border:1px solid var(--dsw-alias-border-l2,#d9dde3)}',
      '.saw-divider{width:1px;height:18px;background:var(--dsw-alias-border-l1,#e5e7eb)}',
      '.saw-note{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}',
      '.saw-tableWrap{flex:1;min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l1,#e5e7eb);border-radius:12px;',
      'background:var(--dsw-alias-bg-layer-1,#fff)}',
      '.saw-table{width:100%;min-width:960px;table-layout:fixed;border-collapse:collapse}',
      '.saw-table th{position:sticky;top:0;z-index:1;text-align:left;font-size:11px;font-weight:600;letter-spacing:.04em;',
      'text-transform:uppercase;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-1,#fff);',
      'padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#e5e7eb)}',
      '.saw-table td{padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#eef0f4);vertical-align:middle;',
      'font-size:13px;line-height:20px;overflow:hidden}',
      '.saw-colSelect{width:36px}',
      '.saw-colName{width:24%}',
      '.saw-colDesc{width:auto}',
      '.saw-colWhere{width:23%}',
      '.saw-colState{width:92px}',
      '.saw-colActions{width:170px}',
      '.saw-selectBox{width:15px;height:15px;cursor:pointer;accent-color:var(--dsw-alias-brand-primary,#4f6ef7)}',
      '.saw-bulk{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;font-size:12px;',
      'background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 8%,transparent);',
      'border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 30%,transparent)}',
      '.saw-expanded td{background:var(--dsw-alias-bg-layer-2,#f3f4f6)}',
      '.saw-expandedRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
      '.saw-issueBadge{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px;border-radius:999px;',
      'font-size:11px;white-space:nowrap;color:var(--dsw-alias-state-warning-primary,#b45309);',
      'background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#b45309) 12%,transparent)}',
      '.saw-row{content-visibility:auto;contain-intrinsic-size:auto 40px;cursor:pointer}',
      '.saw-row:hover td{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 4%,transparent)}',
      '.saw-row[data-disabled="true"] td:not(.saw-colActions){opacity:.64}',
      '.saw-row[data-disabled="true"] .saw-colActions{opacity:1}',
      '.saw-name{display:block;width:100%;font:inherit;font-size:13px;line-height:20px;font-weight:600;color:inherit;',
      'background:none;border:none;padding:0;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.saw-nameCell{display:flex;align-items:center;gap:6px;min-width:0}',
      '.saw-nameCell .saw-name{flex:1 1 auto;min-width:0}',
      '.saw-table th.saw-colSelect,.saw-table td.saw-colSelect{padding-right:0}',
      '.saw-row[data-selected="true"] td{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 6%,transparent)}',
      '.saw-name:hover{color:var(--dsw-alias-brand-primary,#4f6ef7);text-decoration:underline}',
      '.saw-desc{color:var(--dsw-alias-label-secondary,#5c6570);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;',
      'overflow:hidden;overflow-wrap:anywhere}',
      '.saw-path{font-family:var(--ds-font-family-code,ui-monospace,Menlo,Consolas,monospace);font-size:11.5px;line-height:17px;',
      'color:var(--dsw-alias-label-secondary,#5c6570);overflow-wrap:anywhere}',
      '.saw-badge{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;font-size:11px;line-height:20px;',
      'white-space:nowrap;flex:0 0 auto;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f3f4f6)}',
      '.saw-badge[data-state="disabled"]{color:var(--dsw-alias-state-warning-primary,#b45309);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#b45309) 12%,transparent)}',
      '.saw-badge[data-state="enabled"]{color:var(--dsw-alias-state-success-primary,#15803d);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#15803d) 12%,transparent)}',
      '.saw-where{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:nowrap}',
      '.saw-whereProfile{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;',
      'color:var(--dsw-alias-label-secondary,#5c6570)}',
      '.saw-rowActions{display:flex;gap:6px;flex-wrap:nowrap;justify-content:flex-start}',
      '.saw-mini{font:inherit;font-size:11.5px;line-height:16px;height:24px;padding:0 8px;border-radius:6px;cursor:pointer;',
      'white-space:nowrap;flex:0 0 auto;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);',
      'border:1px solid var(--dsw-alias-border-l2,#d9dde3)}',
      '.saw-mini:hover{background:var(--dsw-alias-bg-layer-2,#f3f4f6)}',
      '.saw-mini:disabled{opacity:.5;cursor:default}',
      '.saw-mini:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}',
      '.saw-help{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}',
      '.saw-help>summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;gap:4px;',
      'color:var(--dsw-alias-label-secondary,#5c6570)}',
      '.saw-help>summary::-webkit-details-marker{display:none}',
      '.saw-help>summary:hover{color:var(--dsw-alias-label-primary,#1f2328)}',
      '.saw-helpBody{display:flex;flex-direction:column;gap:2px;padding:6px 0 0 14px}',
      '.saw-empty{padding:28px 16px;text-align:center;color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px}',
      '.saw-error{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:12px;font-size:13px;line-height:20px;',
      'border:1px solid var(--dsw-alias-state-error-primary,#dc2626)}',
      '.saw-errorText{margin:0;color:var(--dsw-alias-state-error-primary,#dc2626);overflow-wrap:anywhere}',
      '.saw-detail{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}',
      '.saw-detailHead{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.saw-detailTitle{margin:0;font-size:16px;line-height:24px;font-weight:600;overflow-wrap:anywhere}',
      '.saw-body{flex:1;min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l1,#e5e7eb);border-radius:12px;',
      'background:var(--dsw-alias-bg-layer-1,#fff);padding:14px 16px}',
      '.saw-pre{margin:0;font-family:var(--ds-font-family-code,ui-monospace,Menlo,Consolas,monospace);font-size:12.5px;',
      'line-height:1.7;white-space:pre-wrap;word-break:break-word}',
      '.saw-editor{flex:1;min-height:220px;box-sizing:border-box;width:100%;resize:vertical;padding:12px 14px;border-radius:12px;',
      'font-family:var(--ds-font-family-code,ui-monospace,Menlo,Consolas,monospace);font-size:12.5px;line-height:1.7;',
      'color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);',
      'border:1px solid var(--dsw-alias-border-l2,#d9dde3)}',
      '.saw-editor:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}',
      '.saw-backdrop{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.38);padding:24px}',
      '.saw-modal{width:min(520px,100%);box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:18px 20px;border-radius:14px;',
      'background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e5e7eb);box-shadow:0 18px 48px rgba(15,23,42,.24)}',
      '.saw-modalTitle{margin:0;font-size:15px;line-height:22px;font-weight:600}',
      '.saw-modalBody{margin:0;font-size:13px;line-height:20px;overflow-wrap:anywhere}',
      '.saw-modalFoot{display:flex;justify-content:flex-end;gap:8px}',
      '.saw-toast{position:fixed;right:20px;bottom:20px;z-index:50;display:flex;align-items:center;gap:10px;max-width:min(460px,calc(100vw - 40px));',
      'padding:10px 14px;border-radius:10px;font-size:12.5px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2328);',
      'background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid var(--dsw-alias-border-l2,#d9dde3);box-shadow:0 12px 32px rgba(15,23,42,.18)}',
      '.saw-toast[data-kind="error"]{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:var(--dsw-alias-state-error-primary,#dc2626)}',
      '.saw-toastText{flex:1;min-width:0;overflow-wrap:anywhere}',
      '.saw-srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}',
    ].join('')

    /** Resolve a Host route against the document's mount point. */
    function apiUrl(path) {
      const relative = path.replace(/^\/+/, '')
      if (typeof document === 'undefined' || typeof document.baseURI !== 'string') return `/${relative}`
      try {
        const resolved = new URL(relative, document.baseURI)
        return `${resolved.pathname}${resolved.search}`
      } catch {
        return `/${relative}`
      }
    }

    /** Read a message from an unknown failure. */
    function messageOf(error) {
      if (error !== null && typeof error === 'object') {
        const message = error.message
        if (typeof message === 'string' && message !== '') return message
      }
      return String(error)
    }

    /** Translate one scope id. */
    function scopeLabel(scope, t) {
      if (scope === 'user') return t('scopeUser')
      if (scope === 'workspace') return t('scopeWorkspace')
      if (scope === 'plugin') return t('scopePlugin')
      if (scope === 'external') return t('scopeExternal')
      return t('scopeOther')
    }

    /** Read the browser-local hidden set. */
    function readHidden() {
      try {
        const raw = window.localStorage.getItem(HIDDEN_KEY)
        const parsed = raw === null ? [] : JSON.parse(raw)
        return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === 'string') : []
      } catch {
        return []
      }
    }

    /** Persist the browser-local hidden set. */
    function writeHidden(keys) {
      try {
        window.localStorage.setItem(HIDDEN_KEY, JSON.stringify(keys))
      } catch {
        // A refusing browser keeps the in-memory set for this view.
      }
    }

    /** Normalize one Host row. */
    function normalizeRow(value) {
      const path = typeof value.path === 'string' && value.path !== '' ? value.path : null
      const entry = typeof value.entry === 'string' && value.entry !== '' ? value.entry : path
      return {
        key: `${path ?? ''}\u0000${value.name}`,
        name: value.name,
        description: typeof value.description === 'string' ? value.description : '',
        whenToUse: typeof value.whenToUse === 'string' && value.whenToUse !== '' ? value.whenToUse : null,
        path,
        entry,
        kind: value.kind === 'dir' ? 'dir' : 'file',
        state: value.state === 'disabled' ? 'disabled' : 'enabled',
        scope: SCOPES.includes(value.category) ? value.category : 'other',
        profile: typeof value.profile === 'string' && value.profile !== '' ? value.profile : null,
        workspace: typeof value.workspace === 'string' && value.workspace !== '' ? value.workspace : null,
        writable: value.writable === true,
        deletable: value.deletable === true,
        editable: value.editable === true,
        link: value.link === true,
        issues: Array.isArray(value.issues) ? value.issues.filter((entry) => typeof entry === 'string') : [],
        source: typeof value.source === 'string' ? value.source : '',
      }
    }

    /** Re-render when the locale changes. */
    function useLocaleRevision(locale) {
      const subscribe = React.useCallback((listener) => {
        if (locale === undefined || locale === null || typeof locale.subscribe !== 'function') return () => {}
        return locale.subscribe(listener)
      }, [locale])
      const getSnapshot = React.useCallback(() => {
        if (locale === undefined || locale === null || typeof locale.getSnapshot !== 'function') return 'en'
        try {
          const snapshot = locale.getSnapshot()
          return snapshot !== null && typeof snapshot === 'object' && typeof snapshot.active === 'string' ? snapshot.active : 'en'
        } catch {
          return 'en'
        }
      }, [locale])
      React.useSyncExternalStore(subscribe, getSnapshot, () => 'en')
    }

    /** The sidebar icon: a small atlas of skill cards. */
    function PanelIcon(props) {
      const size = props !== null && typeof props.size === 'number' && props.size > 0 ? props.size : 16
      const active = props !== null && props.active === true
      return h('svg', {
        viewBox: '0 0 36 36', width: size, height: size, fill: 'none', 'aria-hidden': 'true', focusable: 'false',
        style: { display: 'block', opacity: active ? 1 : 0.86 },
      },
      h('path', { d: 'M7.5 9.75h8l2 3h11v13.5h-21Z', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' }),
      h('path', { d: 'M11 18.75h14M11 22.5h9', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }))
    }

    /** One confirmation dialog with a focus trap. */
    function ConfirmDialog(props) {
      const t = props.t
      const okRef = React.useRef(null)
      React.useEffect(() => {
        const previous = document.activeElement
        okRef.current?.focus?.()
        const onKey = (event) => {
          if (event.key === 'Escape') props.onCancel()
          if (event.key !== 'Tab') return
          const focusables = event.currentTarget.querySelectorAll('button, [href], textarea, input, select')
          if (focusables.length === 0) return
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('keydown', onKey)
          if (previous !== null && typeof previous.focus === 'function') previous.focus()
        }
      }, [props.onCancel])
      return h('div', { className: 'saw-backdrop', role: 'presentation', onClick: (event) => {
        if (event.target === event.currentTarget) props.onCancel()
      } },
      h('div', { className: 'saw-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'saw-confirm-title' },
        h('h2', { className: 'saw-modalTitle', id: 'saw-confirm-title' }, props.title),
        props.body === null || props.body === undefined ? null : h('p', { className: 'saw-modalBody' }, props.body),
        props.detail === null || props.detail === undefined
          ? null
          : h('p', { className: 'saw-modalBody' }, h('code', { className: 'saw-path' }, props.detail)),
        h('div', { className: 'saw-modalFoot' },
          h('button', { type: 'button', className: 'saw-btn', onClick: props.onCancel, disabled: props.busy }, t('cancel')),
          h('button', { type: 'button', className: 'saw-btn saw-btnDanger', onClick: props.onConfirm, disabled: props.busy, ref: okRef },
            props.busy ? t('busy') : props.confirmLabel))))
    }

    /** The Skills Atlas page. */
    function AtlasPage(props) {
      const rawT = props !== null && typeof props.t === 'function' ? props.t : null
      const t = rawT !== null ? rawT : (key) => key
      useLocaleRevision(props !== null ? props.locale : undefined)
      const onBack = props !== null && typeof props.onBack === 'function' ? props.onBack : null

      const [query, setQuery] = React.useState('')
      const [scope, setScope] = React.useState('all')
      const [stateFilter, setStateFilter] = React.useState('all')
      const [profileFilter, setProfileFilter] = React.useState('all')
      const [sort, setSort] = React.useState('name')
      const [showHidden, setShowHidden] = React.useState(false)
      const [hidden, setHidden] = React.useState(readHidden)
      const [catalog, setCatalog] = React.useState({ status: 'loading', rows: [], complete: true, profiles: [] })
      const [view, setView] = React.useState({ mode: 'list' })
      const [banner, setBanner] = React.useState(null)
      const [pending, setPending] = React.useState(null)
      const [purgeOpen, setPurgeOpen] = React.useState(false)
      const [busy, setBusy] = React.useState(null)
      const [toast, setToast] = React.useState(null)
      const [trash, setTrash] = React.useState({ status: 'idle', rows: [] })
      const [selected, setSelected] = React.useState([])
      const [bulkBusy, setBulkBusy] = React.useState(false)
      const [compact, setCompact] = React.useState(false)
      const [expandedKey, setExpandedKey] = React.useState(null)
      const [issueOnly, setIssueOnly] = React.useState(false)
      const [filterOpen, setFilterOpen] = React.useState(false)
      const listSeq = React.useRef(0)
      const detailSeq = React.useRef(0)
      const rootRef = React.useRef(null)
      const filterRef = React.useRef(null)

      const hiddenSet = React.useMemo(() => new Set(hidden), [hidden])
      const selectedSet = React.useMemo(() => new Set(selected), [selected])

      // A narrow panel moves the row actions into an expandable menu row.
      React.useEffect(() => {
        const node = rootRef.current
        if (node === null || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver((entries) => {
          const width = entries[0]?.contentRect?.width ?? node.clientWidth
          setCompact(width > 0 && width < COMPACT_WIDTH)
        })
        observer.observe(node)
        return () => observer.disconnect()
      }, [])

      // The filter panel closes on an outside click or Escape.
      React.useEffect(() => {
        if (!filterOpen) return undefined
        const onPointer = (event) => {
          if (filterRef.current !== null && !filterRef.current.contains(event.target)) setFilterOpen(false)
        }
        const onKey = (event) => {
          if (event.key === 'Escape') setFilterOpen(false)
        }
        document.addEventListener('mousedown', onPointer)
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('mousedown', onPointer)
          document.removeEventListener('keydown', onKey)
        }
      }, [filterOpen])

      const commitHidden = React.useCallback((next) => {
        setHidden(next)
        writeHidden(next)
      }, [])

      const notify = React.useCallback((next) => {
        setToast(next)
        if (next === null) return
        if (next.undo === undefined) window.setTimeout(() => setToast((current) => (current === next ? null : current)), 4000)
      }, [])

      const load = React.useCallback(() => {
        const seq = listSeq.current + 1
        listSeq.current = seq
        setCatalog((previous) => ({ ...previous, status: 'loading' }))
        fetch(apiUrl(`${API}/skills`), { headers: { accept: 'application/json' }, cache: 'no-store' })
          .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return response.json()
          })
          .then((body) => {
            if (seq !== listSeq.current) return
            const rows = body !== null && typeof body === 'object' && Array.isArray(body.skills)
              ? body.skills.filter((row) => row !== null && typeof row === 'object' && typeof row.name === 'string').map(normalizeRow)
              : []
            setCatalog({
              status: 'ready',
              rows,
              complete: body !== null && typeof body === 'object' ? body.complete !== false : false,
              profiles: body !== null && typeof body === 'object' && Array.isArray(body.profiles) ? body.profiles : [],
            })
          })
          .catch((error) => setCatalog({ status: 'error', rows: [], complete: true, profiles: [], message: messageOf(error) }))
      }, [])

      React.useEffect(() => {
        load()
      }, [load])

      const loadTrash = React.useCallback(() => {
        setTrash((previous) => ({ ...previous, status: 'loading' }))
        fetch(apiUrl(`${API}/trash`), { headers: { accept: 'application/json' }, cache: 'no-store' })
          .then((response) => response.json())
          .then((body) => setTrash({ status: 'ready', rows: Array.isArray(body?.trash) ? body.trash : [] }))
          .catch((error) => setTrash({ status: 'error', rows: [], message: messageOf(error) }))
      }, [])

      // The trash count is visible from the list, so read it once up front.
      React.useEffect(() => {
        loadTrash()
      }, [loadTrash])

      /** Run one write request, then refresh whatever it changed. */
      const write = React.useCallback(async (route, body, key, mapError) => {
        setBusy(key ?? null)
        setBanner(null)
        try {
          const response = await fetch(apiUrl(`${API}/${route}`), {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json', [WRITE_HEADER]: '1' },
            body: JSON.stringify(body),
          })
          const payload = await response.json().catch(() => null)
          if (!response.ok) {
            const error = new Error(payload?.message ?? `HTTP ${response.status}`)
            if (typeof mapError === 'function') {
              const mapped = mapError(error)
              if (typeof mapped === 'string' && mapped !== '') {
                setBanner({ kind: 'error', text: mapped })
                return null
              }
            }
            throw error
          }
          return payload
        } catch (error) {
          setBanner({ kind: 'error', text: t('failed', { message: messageOf(error) }) })
          return null
        } finally {
          setBusy(null)
        }
      }, [t])

      const openRow = React.useCallback((row) => {
        const seq = detailSeq.current + 1
        detailSeq.current = seq
        setView({ mode: 'detail', status: 'loading', row, content: '', message: '' })
        const params = new URLSearchParams({ name: row.name })
        if (row.path !== null) params.set('path', row.path)
        if (row.workspace !== null) params.set('cwd', row.workspace)
        fetch(apiUrl(`${API}/skill?${params.toString()}`), { headers: { accept: 'application/json' }, cache: 'no-store' })
          .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return response.json()
          })
          .then((body) => {
            if (seq !== detailSeq.current) return
            setView({
              mode: 'detail', status: 'ready', row,
              content: typeof body?.content === 'string' ? body.content : '',
              path: typeof body?.path === 'string' ? body.path : row.path,
              whenToUse: typeof body?.whenToUse === 'string' ? body.whenToUse : row.whenToUse,
              message: '',
            })
          })
          .catch((error) => {
            if (seq !== detailSeq.current) return
            setView({ mode: 'detail', status: 'error', row, content: '', message: messageOf(error) })
          })
      }, [])

      const startEdit = React.useCallback((row, content) => {
        setView({ mode: 'edit', row, draft: content, message: '' })
      }, [])

      const toggle = React.useCallback(async (row) => {
        const disable = row.state !== 'disabled'
        const outcome = await write('toggle', { path: row.path ?? row.entry, disable }, row.key)
        if (outcome === null) return
        notify({ kind: 'ok', text: disable ? t('toggledOff', { name: row.name }) : t('toggledOn', { name: row.name }) })
        load()
      }, [write, load, notify, t])

      const remove = React.useCallback(async (row) => {
        const outcome = await write('delete', { path: row.path ?? row.entry }, row.key)
        setPending(null)
        if (outcome === null) return
        notify({
          kind: 'ok',
          text: t('deleted', { name: row.name }),
          undo: async () => {
            const restored = await write('restore', { id: outcome.id })
            if (restored !== null) notify({ kind: 'ok', text: t('restored', { path: restored.path }) })
            load()
            loadTrash()
          },
        })
        load()
        loadTrash()
      }, [write, load, loadTrash, notify, t])

      const restore = React.useCallback(async (entry) => {
        const outcome = await write('restore', { id: entry.id }, entry.id, (error) => (
          /occupied/i.test(messageOf(error)) ? t('trashOccupied') : undefined
        ))
        if (outcome !== null) notify({ kind: 'ok', text: t('restored', { path: outcome.path }) })
        loadTrash()
        load()
      }, [write, loadTrash, load, notify, t])

      /** Restore every trash entry that can still go back. */
      const restoreAll = React.useCallback(async () => {
        const payload = await write('restore', { all: true }, 'restore-all')
        if (payload === null) return
        const results = Array.isArray(payload.results) ? payload.results : []
        const ok = results.filter((entry) => entry.ok === true).length
        notify({ kind: 'ok', text: t('bulkDone', { ok: String(ok), failed: String(results.length - ok) }) })
        loadTrash()
        load()
      }, [write, notify, loadTrash, load, t])

      /** Drop every trash entry for good. */
      const purge = React.useCallback(async () => {
        const payload = await write('trash-empty', {}, 'purge')
        setPurgeOpen(false)
        if (payload === null) return
        notify({ kind: 'ok', text: t('trashPurgeDone', { count: String(payload.removed ?? 0) }) })
        loadTrash()
      }, [write, notify, loadTrash, t])

      const save = React.useCallback(async (row, draft) => {
        const outcome = await write('content', { path: row.path ?? row.entry, content: draft }, row.key)
        if (outcome === null) return
        notify({ kind: 'ok', text: t('saved', { path: outcome.path }) })
        load()
        openRow({ ...row, path: outcome.path })
      }, [write, load, openRow, notify, t])

      /** Copy one entry path to the clipboard. */
      const copyPath = React.useCallback(async (path) => {
        if (typeof path !== 'string' || path === '') return
        try {
          await navigator.clipboard.writeText(path)
          notify({ kind: 'ok', text: t('copied') })
        } catch (error) {
          notify({ kind: 'error', text: t('failed', { message: messageOf(error) }) })
        }
      }, [notify, t])

      /** Ask the Host to reveal one entry in the platform file manager. */
      const reveal = React.useCallback(async (path) => {
        if (typeof path !== 'string' || path === '') return
        const outcome = await write('reveal', { path })
        if (outcome !== null) notify({ kind: 'ok', text: t('revealed') })
      }, [write, notify, t])

      const availableScopes = React.useMemo(() => {
        const present = new Set(catalog.rows.map((row) => row.scope))
        return SCOPES.filter((entry) => present.has(entry))
      }, [catalog.rows])

      const profiles = React.useMemo(() => {
        const names = new Set()
        for (const row of catalog.rows) names.add(row.profile ?? 'shared')
        return [...names].sort()
      }, [catalog.rows])

      const counts = React.useMemo(() => {
        let enabled = 0
        let disabled = 0
        let hiddenCount = 0
        let issueCount = 0
        for (const row of catalog.rows) {
          if (row.state === 'disabled') disabled += 1
          else enabled += 1
          if (hiddenSet.has(row.key)) hiddenCount += 1
          if (row.issues.length > 0) issueCount += 1
        }
        return { enabled, disabled, hidden: hiddenCount, issues: issueCount }
      }, [catalog.rows, hiddenSet])

      const hiddenRows = React.useMemo(
        () => catalog.rows.filter((row) => hiddenSet.has(row.key)),
        [catalog.rows, hiddenSet],
      )

      const visible = React.useMemo(() => {
        const needle = query.trim().toLowerCase()
        const filtered = catalog.rows.filter((row) => {
          if (!showHidden && hiddenSet.has(row.key)) return false
          if (issueOnly && row.issues.length === 0) return false
          if (scope !== 'all' && row.scope !== scope) return false
          if (stateFilter !== 'all' && row.state !== stateFilter) return false
          const profileName = row.profile ?? 'shared'
          if (profileFilter !== 'all' && profileName !== profileFilter) return false
          if (needle === '') return true
          return `${row.name}\n${row.description}\n${row.path ?? ''}\n${profileName}\n${row.source}`.toLowerCase().includes(needle)
        })
        const ordered = [...filtered]
        ordered.sort((left, right) => {
          if (sort === 'state') return left.state.localeCompare(right.state) || left.name.localeCompare(right.name)
          if (sort === 'profile') return (left.profile ?? '').localeCompare(right.profile ?? '') || left.name.localeCompare(right.name)
          return left.name.localeCompare(right.name)
        })
        return ordered
      }, [catalog.rows, query, scope, stateFilter, profileFilter, sort, hiddenSet, showHidden, issueOnly])

      /** Run one batch action over the selected, visible and eligible rows. */
      const runBulk = React.useCallback(async (action) => {
        const targets = visible
          .filter((row) => selectedSet.has(row.key))
          .filter((row) => (action === 'delete' ? row.deletable : row.writable))
          .map((row) => row.path ?? row.entry)
          .filter((path) => typeof path === 'string' && path !== '')
        if (targets.length === 0) return
        setBulkBusy(true)
        const payload = await write('batch', { action, paths: targets })
        setBulkBusy(false)
        if (payload === null) return
        const results = Array.isArray(payload.results) ? payload.results : []
        const ok = results.filter((entry) => entry.ok === true).length
        notify({ kind: 'ok', text: t('bulkDone', { ok: String(ok), failed: String(results.length - ok) }) })
        setSelected([])
        load()
        loadTrash()
      }, [visible, selectedSet, write, notify, load, loadTrash, t])

      const chip = (value, label, active, onClick) => h('button', {
        key: value,
        type: 'button',
        className: 'saw-chip',
        'data-on': active ? 'true' : 'false',
        'aria-pressed': active,
        onClick,
      }, label)

      const activeFilters = [scope !== 'all', stateFilter !== 'all', profileFilter !== 'all', sort !== 'name', issueOnly]
        .filter(Boolean).length

      const clearFilters = () => {
        setScope('all')
        setStateFilter('all')
        setProfileFilter('all')
        setSort('name')
        setIssueOnly(false)
      }

      /** One compact panel instead of a row of chips in the toolbar. */
      const renderFilterPanel = () => h('div', {
        className: 'saw-filterPanel',
        role: 'dialog',
        'aria-label': t('filterPanel'),
      },
      h('div', { className: 'saw-filterGroup' },
        h('span', { className: 'saw-filterLabel' }, t('scopeLabel')),
        h('div', { className: 'saw-chips' },
          [chip('all', t('all'), scope === 'all', () => setScope('all'))].concat(
            availableScopes.map((entry) => chip(entry, scopeLabel(entry, t), scope === entry, () => setScope(entry))),
          ))),
      h('div', { className: 'saw-filterGroup' },
        h('span', { className: 'saw-filterLabel' }, t('stateLabel')),
        h('div', { className: 'saw-chips' },
          [chip('all', t('all'), stateFilter === 'all', () => setStateFilter('all'))].concat([
            chip('enabled', t('stateEnabled'), stateFilter === 'enabled', () => setStateFilter('enabled')),
            chip('disabled', t('stateDisabled'), stateFilter === 'disabled', () => setStateFilter('disabled')),
          ]))),
      profiles.length > 1
        ? h('label', { className: 'saw-filterGroup' },
          h('span', { className: 'saw-filterLabel' }, t('profileLabel')),
          h('select', {
            className: 'saw-select', value: profileFilter,
            onChange: (event) => setProfileFilter(event.target.value),
          }, [h('option', { key: 'all', value: 'all' }, t('all'))].concat(
            profiles.map((entry) => h('option', { key: entry, value: entry }, entry === 'shared' ? t('shared') : entry)),
          )))
        : null,
      h('label', { className: 'saw-filterGroup' },
        h('span', { className: 'saw-filterLabel' }, t('sortLabel')),
        h('select', {
          className: 'saw-select', value: sort,
          onChange: (event) => setSort(event.target.value),
        }, [
          h('option', { key: 'name', value: 'name' }, t('sortName')),
          h('option', { key: 'state', value: 'state' }, t('sortState')),
          h('option', { key: 'profile', value: 'profile' }, t('sortProfile')),
        ])),
      h('div', { className: 'saw-filterGroup' },
        counts.issues === 0
          ? null
          : h('div', { className: 'saw-chips' },
            chip('issues', t('issueFilterOnly', { count: String(counts.issues) }), issueOnly, () => setIssueOnly((value) => !value))),
        counts.hidden === 0
          ? null
          : h('div', { className: 'saw-chips' },
            chip('hidden', showHidden ? t('hideHidden') : t('showHidden', { count: String(counts.hidden) }), showHidden, () => setShowHidden((value) => !value)))),
      h('div', { className: 'saw-filterFoot' },
        h('button', { type: 'button', className: 'saw-btn', onClick: clearFilters }, t('resetFilters')),
        h('button', { type: 'button', className: 'saw-btn', onClick: () => setFilterOpen(false) }, t('done'))))

      /** Localized label for one issue code. */
      const issueLabel = (code) => {
        if (code === 'no-frontmatter') return t('issueNoFrontmatter')
        if (code === 'missing-name') return t('issueMissingName')
        if (code === 'invalid-name') return t('issueInvalidName')
        if (code === 'missing-description') return t('issueMissingDescription')
        if (code === 'short-description') return t('issueShortDescription')
        if (code === 'name-mismatch') return t('issueNameMismatch')
        if (code === 'link') return t('issueLink')
        return code
      }

      const toggleSelect = (key) => setSelected((previous) => (
        previous.includes(key) ? previous.filter((entry) => entry !== key) : [...previous, key]
      ))

      const allSelected = visible.length > 0 && visible.every((row) => selectedSet.has(row.key))

      /**
       * One action list per row, shared by the inline cell and the expanded menu.
       * @param {any} row - the row.
       * @returns {any[]} actions in display order.
       */
      const actionItems = (row) => {
        const path = row.path ?? row.entry ?? ''
        const items = [
          { key: 'view', label: t('viewAction'), run: () => openRow(row) },
        ]
        if (row.editable) {
          items.push({ key: 'edit', label: t('editAction'), run: () => {
            setExpandedKey(null)
            openRow(row)
          } })
        }
        if (row.writable) {
          items.push({
            key: 'toggle',
            label: row.state === 'disabled' ? t('enable') : t('disable'),
            disabled: busy === row.key,
            run: () => toggle(row),
          })
        }
        items.push({ key: 'copy', label: t('copyPath'), run: () => copyPath(path) })
        items.push({ key: 'reveal', label: t('reveal'), disabled: path === '', run: () => reveal(path) })
        items.push({
          key: 'hide',
          label: hiddenSet.has(row.key) ? t('unhide') : t('hide'),
          run: () => commitHidden(hiddenSet.has(row.key) ? hidden.filter((key) => key !== row.key) : [...hidden, row.key]),
        })
        if (row.deletable) {
          items.push({ key: 'delete', label: t('remove'), disabled: busy === row.key, run: () => setPending(row) })
        }
        return items
      }

      const rowActions = (row) => {
        const inline = compact ? [] : ['toggle', 'delete']
        const buttons = actionItems(row).filter((item) => inline.includes(item.key))
          .map((item) => h('button', {
            key: item.key,
            type: 'button',
            className: 'saw-mini',
            disabled: item.disabled === true,
            onClick: (event) => {
              event.stopPropagation()
              item.run()
            },
          }, item.label))
        buttons.push(h('button', {
          key: 'more',
          type: 'button',
          className: 'saw-mini',
          'aria-expanded': expandedKey === row.key,
          'aria-label': t('menu'),
          title: t('menu'),
          disabled: busy === row.key,
          onClick: (event) => {
            event.stopPropagation()
            setExpandedKey((current) => (current === row.key ? null : row.key))
          },
        }, '…'))
        return h('div', { className: 'saw-rowActions' }, buttons)
      }

      /** The expanded action row shown under a selected row. */
      const expandedActions = (row) => {
        const path = row.path ?? row.entry ?? ''
        const items = actionItems(row)
        const buttons = items
          .filter((item) => item.key !== 'view')
          .map((item) => h('button', {
            key: item.key,
            type: 'button',
            className: 'saw-mini',
            disabled: item.disabled === true,
            onClick: (event) => {
              event.stopPropagation()
              item.run()
            },
          }, item.label))
        return h('tr', { key: `${row.key}:actions`, className: 'saw-expanded' },
          h('td', { colSpan: 6 }, h('div', { className: 'saw-expandedRow' },
            h('span', { className: 'saw-path' }, path),
            h('button', {
              type: 'button',
              className: 'saw-mini',
              onClick: (event) => {
                event.stopPropagation()
                openRow(row)
              },
            }, t('viewAction')),
            buttons)))
      }

      const renderList = () => {
        const body = catalog.status === 'error'
          ? h('div', { className: 'saw-error' },
            h('p', { className: 'saw-errorText' }, `${t('listError')} ${catalog.message ?? ''}`),
            h('button', { type: 'button', className: 'saw-btn', onClick: load }, t('retry')))
          : catalog.status === 'loading' && catalog.rows.length === 0
            ? h('div', { className: 'saw-empty' }, t('loading'))
            : visible.length === 0
              ? h('div', { className: 'saw-tableWrap' }, h('div', { className: 'saw-empty' }, catalog.rows.length === 0 ? t('emptyCatalog') : t('emptySearch')))
              : h('div', { className: 'saw-tableWrap' },
                h('table', { className: 'saw-table' },
                  h('colgroup', null, [
                    h('col', { key: 'select', className: 'saw-colSelect' }),
                    h('col', { key: 'name', className: 'saw-colName' }),
                    h('col', { key: 'desc', className: 'saw-colDesc' }),
                    h('col', { key: 'where', className: 'saw-colWhere' }),
                    h('col', { key: 'state', className: 'saw-colState' }),
                    h('col', { key: 'actions', className: 'saw-colActions' }),
                  ]),
                  h('thead', null, h('tr', null, [
                    h('th', { key: 'select', scope: 'col', className: 'saw-colSelect' },
                      h('input', {
                        type: 'checkbox',
                        className: 'saw-selectBox',
                        'aria-label': t('selectAll'),
                        checked: allSelected,
                        onChange: () => setSelected(allSelected ? [] : visible.map((row) => row.key)),
                      })),
                    h('th', { key: 'name', scope: 'col' }, t('colName')),
                    h('th', { key: 'desc', scope: 'col' }, t('colDescription')),
                    h('th', { key: 'where', scope: 'col' }, t('colWhere')),
                    h('th', { key: 'state', scope: 'col' }, t('colState')),
                    h('th', { key: 'actions', scope: 'col' }, t('colActions')),
                  ])),
                  h('tbody', null, visible.flatMap((row) => {
                    const main = h('tr', {
                      key: row.key,
                      className: 'saw-row',
                      'data-disabled': row.state === 'disabled' ? 'true' : 'false',
                      'data-selected': selectedSet.has(row.key) ? 'true' : 'false',
                      tabIndex: 0,
                      onClick: () => openRow(row),
                      onKeyDown: (event) => {
                        if (event.target !== event.currentTarget) return
                        if (event.key !== 'Enter' && event.key !== ' ') return
                        event.preventDefault()
                        openRow(row)
                      },
                    }, [
                      h('td', { key: 'select', className: 'saw-colSelect' },
                        h('input', {
                          type: 'checkbox',
                          className: 'saw-selectBox',
                          'aria-label': t('selectRow', { name: row.name }),
                          checked: selectedSet.has(row.key),
                          onClick: (event) => event.stopPropagation(),
                          onChange: () => toggleSelect(row.key),
                        })),
                      h('td', { key: 'name', className: 'saw-colName' },
                        h('div', { className: 'saw-nameCell' },
                          h('button', {
                            type: 'button', className: 'saw-name', title: row.name,
                            onClick: (event) => {
                              event.stopPropagation()
                              openRow(row)
                            },
                          }, row.name),
                          row.issues.length === 0
                            ? null
                            : h('span', {
                              className: 'saw-issueBadge',
                              title: row.issues.map((code) => issueLabel(code)).join(' · '),
                            }, `⚠ ${row.issues.length}`))),
                      h('td', { key: 'desc', className: 'saw-colDesc' },
                        h('span', { className: 'saw-desc', title: row.description }, row.description)),
                      h('td', { key: 'where', className: 'saw-colWhere' },
                        h('div', { className: 'saw-where' },
                          h('span', { className: 'saw-badge' }, scopeLabel(row.scope, t)),
                          h('span', { className: 'saw-whereProfile', title: row.profile ?? t('shared') }, row.profile ?? t('shared')),
                          row.link ? h('span', { className: 'saw-badge', title: t('sourceLink') }, t('linkBadge')) : null)),
                      h('td', { key: 'state', className: 'saw-colState' },
                        h('span', { className: 'saw-badge', 'data-state': row.state }, row.state === 'disabled' ? t('stateDisabled') : t('stateEnabled'))),
                      h('td', { key: 'actions', className: 'saw-colActions' }, rowActions(row)),
                    ])
                    return expandedKey === row.key ? [main, expandedActions(row)] : [main]
                  }))))
        return h(React.Fragment, null,
          h('div', { className: 'saw-toolbar' },
            h('input', {
              type: 'search', className: 'saw-search', value: query, placeholder: t('searchPlaceholder'),
              'aria-label': t('searchLabel'), onChange: (event) => setQuery(event.target.value),
            }),
            h('div', { className: 'saw-filterWrap', ref: filterRef },
              h('button', {
                type: 'button',
                className: 'saw-btn saw-filterBtn',
                'aria-expanded': filterOpen,
                'aria-label': activeFilters === 0 ? t('filter') : `${t('filter')}: ${t('activeFilters', { count: String(activeFilters) })}`,
                onClick: () => setFilterOpen((value) => !value),
              },
              t('filter'),
              activeFilters === 0 ? null : h('span', { className: 'saw-filterCount' }, String(activeFilters))),
              filterOpen ? renderFilterPanel() : null),
            h('button', { type: 'button', className: 'saw-btn', onClick: () => { loadTrash(); setView({ mode: 'trash' }) } },
              trash.rows.length === 0 ? t('trash') : `${t('trash')} (${trash.rows.length})`)),
          selected.length === 0
            ? null
            : h('div', { className: 'saw-bulk' },
              h('span', null, t('selected', { count: String(selected.length) })),
              h('button', { type: 'button', className: 'saw-btn', disabled: bulkBusy, onClick: () => runBulk('disable') }, t('bulkDisable')),
              h('button', { type: 'button', className: 'saw-btn', disabled: bulkBusy, onClick: () => runBulk('enable') }, t('bulkEnable')),
              h('button', { type: 'button', className: 'saw-btn saw-btnDanger', disabled: bulkBusy, onClick: () => runBulk('delete') }, t('bulkDelete')),
              h('button', { type: 'button', className: 'saw-btn', disabled: bulkBusy, onClick: () => setSelected([]) }, t('clearSelection'))),
          catalog.complete === false ? h('p', { className: 'saw-note' }, t('incomplete')) : null,
          compact ? h('p', { className: 'saw-note' }, t('compactHint')) : null,
          hiddenRows.length > 0
            ? h('div', { className: 'saw-bulk' },
              h('span', null, `${t('hiddenCount', { count: String(hiddenRows.length) })} · ${hiddenRows.map((row) => row.name).join(', ')}`),
              h('button', { type: 'button', className: 'saw-btn', onClick: () => commitHidden([]) }, t('hiddenClear')))
            : null,
          catalog.rows.length > 0 && !catalog.rows.some((row) => row.deletable)
            ? h('p', { className: 'saw-note' }, t('noDeletable'))
            : null,
          h('details', { className: 'saw-help' },
            h('summary', null, t('help')),
            h('div', { className: 'saw-helpBody' },
              h('p', { className: 'saw-note' }, t('hintDisable')),
              catalog.rows.some((row) => row.scope === 'external') ? h('p', { className: 'saw-note' }, t('hintExternal')) : null,
              h('p', { className: 'saw-note' }, t('hintDelete')),
              counts.hidden > 0 ? h('p', { className: 'saw-note' }, t('hintHide')) : null,
              h('p', { className: 'saw-note' }, t('hintReadonly')))),
          body)
      }

      const renderDetail = () => {
        const row = view.row
        const path = typeof view.path === 'string' && view.path !== '' ? view.path : row.path
        const head = h('div', { className: 'saw-detailHead' },
          h('button', { type: 'button', className: 'saw-btn', onClick: () => setView({ mode: 'list' }) }, t('detailBack')),
          h('h2', { className: 'saw-detailTitle' }, row.name),
          h('span', { className: 'saw-badge' }, scopeLabel(row.scope, t)),
          h('span', { className: 'saw-badge', 'data-state': row.state }, row.state === 'disabled' ? t('stateDisabled') : t('stateEnabled')),
          row.profile === null ? null : h('span', { className: 'saw-badge' }, row.profile),
          row.editable
            ? h('button', {
              type: 'button', className: 'saw-btn',
              disabled: view.status !== 'ready' || typeof view.content !== 'string',
              onClick: () => startEdit(row, view.content),
            }, t('edit'))
            : null,
          h('button', { type: 'button', className: 'saw-btn', onClick: () => copyPath(path) }, t('copyPath')),
          h('button', { type: 'button', className: 'saw-btn', onClick: () => reveal(path) }, t('reveal')))
        const meta = h('div', { className: 'saw-note' },
          h('code', { className: 'saw-path' }, path ?? row.entry ?? ''),
          row.workspace === null ? null : h('p', { className: 'saw-note' }, t('workspace', { path: row.workspace })),
          view.whenToUse ? h('p', { className: 'saw-note' }, t('whenToUse', { text: view.whenToUse })) : null)
        const body = view.status === 'loading'
          ? h('div', { className: 'saw-empty' }, t('detailLoading'))
          : view.status === 'error'
            ? h('div', { className: 'saw-error' },
              h('p', { className: 'saw-errorText' }, `${t('detailError')} ${view.message ?? ''}`),
              h('button', { type: 'button', className: 'saw-btn', onClick: () => openRow(row) }, t('retry')))
            : h('div', { className: 'saw-body' }, h('pre', { className: 'saw-pre' }, view.content))
        return h('div', { className: 'saw-detail' }, head, meta, body)
      }

      const renderEdit = () => {
        const row = view.row
        return h('div', { className: 'saw-detail' },
          h('div', { className: 'saw-detailHead' },
            h('h2', { className: 'saw-detailTitle' }, `${t('editTitle')} · ${row.name}`),
            h('button', { type: 'button', className: 'saw-btn', onClick: () => openRow(row) }, t('cancel')),
            h('button', {
              type: 'button', className: 'saw-btn', disabled: busy === row.key,
              onClick: () => save(row, view.draft),
            }, busy === row.key ? t('saving') : t('save'))),
          h('textarea', {
            className: 'saw-editor', value: view.draft, spellCheck: false,
            'aria-label': t('editTitle'), placeholder: t('editPlaceholder'),
            onChange: (event) => setView((current) => ({ ...current, draft: event.target.value })),
          }),
          h('p', { className: 'saw-note' }, row.path ?? row.entry ?? ''))
      }

      const renderTrash = () => h('div', { className: 'saw-detail' },
        h('div', { className: 'saw-detailHead' },
          h('button', { type: 'button', className: 'saw-btn', onClick: () => setView({ mode: 'list' }) }, t('detailBack')),
          h('h2', { className: 'saw-detailTitle' }, t('trashTitle')),
          h('button', { type: 'button', className: 'saw-btn', onClick: loadTrash }, t('refresh')),
          h('button', {
            type: 'button', className: 'saw-btn',
            disabled: trash.rows.length === 0 || busy === 'restore-all',
            onClick: restoreAll,
          }, t('trashRestoreAll')),
          h('button', {
            type: 'button', className: 'saw-btn saw-btnDanger',
            disabled: trash.rows.length === 0,
            onClick: () => setPurgeOpen(true),
          }, t('trashPurge'))),
        trash.status === 'loading' && trash.rows.length === 0
          ? h('div', { className: 'saw-empty' }, t('loading'))
          : trash.rows.length === 0
            ? h('div', { className: 'saw-empty' }, t('trashEmpty'))
            : h('div', { className: 'saw-tableWrap' },
              h('table', { className: 'saw-table' },
                h('thead', null, h('tr', null, [
                  h('th', { key: 'name', scope: 'col' }, t('colName')),
                  h('th', { key: 'path', scope: 'col' }, t('colWhere')),
                  h('th', { key: 'at', scope: 'col' }, t('colDeleted')),
                  h('th', { key: 'actions', scope: 'col' }, t('colActions')),
                ])),
                h('tbody', null, trash.rows.map((entry) => h('tr', { key: entry.id, className: 'saw-row' }, [
                  h('td', { key: 'name' }, entry.name),
                  h('td', { key: 'path' }, h('code', { className: 'saw-path' }, entry.originPath)),
                  h('td', { key: 'at', className: 'saw-note' },
                    t('trashAt', { time: entry.at === undefined ? '' : new Date(entry.at).toLocaleString() })),
                  h('td', { key: 'actions' }, h('button', {
                    type: 'button', className: 'saw-mini', disabled: busy === entry.id,
                    onClick: () => restore(entry),
                  }, t('trashRestore'))),
                ]))))))

      const viewBody = view.mode === 'detail'
        ? renderDetail()
        : view.mode === 'edit'
          ? renderEdit()
          : view.mode === 'trash'
            ? renderTrash()
            : renderList()

      return h('div', { className: 'saw-root', ref: rootRef },
        h('style', null, CSS),
        h('div', { className: 'saw-inner' },
          h('div', { className: 'saw-head' },
            h('div', null,
              h('h1', { className: 'saw-title' }, t('title')),
              h('p', { className: 'saw-sub' }, t('subtitle', {
                count: String(catalog.rows.length),
                enabled: String(counts.enabled),
                disabled: String(counts.disabled),
                hidden: String(counts.hidden),
              }))),
            h('div', { className: 'saw-actions' },
              onBack === null ? null : h('button', { type: 'button', className: 'saw-btn', onClick: onBack }, t('back')),
              h('button', { type: 'button', className: 'saw-btn', disabled: catalog.status === 'loading', onClick: load }, t('refresh')))),
          h('div', { 'aria-live': 'polite', className: 'saw-srOnly' }, banner === null ? '' : banner.text),
          banner === null ? null : h('div', { className: 'saw-error' }, h('p', { className: 'saw-errorText' }, banner.text)),
          viewBody),
        pending === null ? null : h(ConfirmDialog, {
          t,
          title: t('confirmTitle'),
          body: t('confirmBody', { name: pending.name }),
          detail: pending.entry ?? '',
          confirmLabel: t('confirmDelete'),
          busy: busy === pending.key,
          onCancel: () => setPending(null),
          onConfirm: () => remove(pending),
        }),
        purgeOpen ? h(ConfirmDialog, {
          t,
          title: t('trashPurgeTitle'),
          body: t('trashPurgeBody', { count: String(trash.rows.length) }),
          detail: null,
          confirmLabel: t('trashPurgeConfirm'),
          busy: busy === 'purge',
          onCancel: () => setPurgeOpen(false),
          onConfirm: purge,
        }) : null,
        toast === null ? null : h('div', { className: 'saw-toast', 'data-kind': toast.kind, role: 'status' },
          h('span', { className: 'saw-toastText' }, toast.text),
          toast.undo === undefined ? null : h('button', {
            type: 'button', className: 'saw-btn',
            onClick: () => {
              const undo = toast.undo
              setToast(null)
              undo()
            },
          }, t('undo'))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'skills atlas: dictionaries')
        const t = ctx.locale.bind(NS)

        let layout
        ctx.inject(['layout'], (scoped) => {
          layout = scoped.layout
          return () => {
            if (layout === scoped.layout) layout = undefined
          }
        })

        const backToConversation = () => {
          const service = layout
          if (service === undefined || service === null || typeof service.selectPanel !== 'function') return
          try {
            service.selectPanel(null)
          } catch {
            // Staying on the page beats failing the click.
          }
        }

        const offMain = ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ t, locale: ctx.locale, onBack: backToConversation }),
        }, AtlasPage))

        const offRow = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 2,
          label: () => t('nav'),
          locale: NS,
        }, PanelIcon))

        ctx.effect(() => () => {
          for (const off of [offRow, offMain]) {
            if (typeof off !== 'function') continue
            try {
              off()
            } catch {
              // An already-collapsed declaration owns no row of ours.
            }
          }
        }, 'skills atlas: release the page and its sidebar row')

        ctx.effect(() => () => {
          const service = layout
          if (service === undefined || service === null) return
          try {
            const info = service.panelInfo
            const snapshot = info !== undefined && info !== null && typeof info.getSnapshot === 'function' ? info.getSnapshot() : undefined
            if (snapshot !== undefined && snapshot !== null && snapshot.activePanelId === PANEL_ID && typeof service.selectPanel === 'function') {
              service.selectPanel(null)
            }
          } catch {
            // A shell without the panel observable keeps its own selection.
          }
        }, 'skills atlas: release its own panel on unload')
      },
    }
  },
})