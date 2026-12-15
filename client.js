window.__ModuleLoader__.load({
  id: 'dsh-skills-atlas',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this package. */
    const NS = 'dsh-skills-atlas'
    /** Sidebar panel id and its matching `main` panel key. */
    const PANEL_ID = 'skills-atlas'
    /** Host route root registered by the Host half. */
    const API = '/skills-atlas'
    /** Header every write request must carry; the Host refuses it otherwise. */
    const WRITE_HEADER = 'x-dsh-skills-atlas'

    const zh = {
      nav: 'Skills',
      title: 'Skills',
      subtitle: '共 {count} 个 · 已启用 {enabled} · 已停用 {disabled}',
      scopeNote: '只显示用户级和工作区级技能根目录；插件包内置和其他档案的 skill 不在本页管理范围。',
      searchPlaceholder: '搜索技能名称、描述或工作区',
      searchLabel: '搜索技能',
      refresh: '刷新',
      back: '返回对话',
      colName: '名称',
      colDescription: '描述',
      colScope: '作用域',
      colState: '状态',
      colActions: '操作',
      scopeUser: '用户级',
      scopeWorkspace: '工作区级',
      stateEnabled: '启用',
      stateDisabled: '已停用',
      enable: '启用',
      disable: '停用',
      remove: '删除',
      linkBadge: '符号链接，只读',
      readonly: '只读',
      loading: '正在加载技能…',
      emptyCatalog: '当前没有可管理的技能。',
      emptySearch: '没有匹配当前搜索条件的技能。',
      retry: '重试',
      busy: '处理中…',
      failed: '操作失败：{message}',
      toggledOff: '已停用：{name}',
      toggledOn: '已启用：{name}',
      deleted: '已删除：{name}',
      confirmTitle: '永久删除技能',
      confirmBody: '「{name}」会从磁盘永久删除，无法恢复。',
      confirmDelete: '永久删除',
      cancel: '取消',
    }

    const en = {
      nav: 'Skills',
      title: 'Skills',
      subtitle: '{count} skills · {enabled} enabled · {disabled} disabled',
      scopeNote: 'Only user-level and workspace skill roots are shown; plugin-bundled and other-profile skills are out of scope.',
      searchPlaceholder: 'Search name, description, or workspace',
      searchLabel: 'Search skills',
      refresh: 'Refresh',
      back: 'Back to chat',
      colName: 'Name',
      colDescription: 'Description',
      colScope: 'Scope',
      colState: 'State',
      colActions: 'Actions',
      scopeUser: 'User',
      scopeWorkspace: 'Workspace',
      stateEnabled: 'Enabled',
      stateDisabled: 'Disabled',
      enable: 'Enable',
      disable: 'Disable',
      remove: 'Delete',
      linkBadge: 'Symbolic link, read-only',
      readonly: 'Read-only',
      loading: 'Loading skills…',
      emptyCatalog: 'There are no manageable skills right now.',
      emptySearch: 'No skill matches the current search.',
      retry: 'Retry',
      busy: 'Working…',
      failed: 'Action failed: {message}',
      toggledOff: 'Disabled: {name}',
      toggledOn: 'Enabled: {name}',
      deleted: 'Deleted: {name}',
      confirmTitle: 'Delete skill permanently',
      confirmBody: '“{name}” will be permanently removed from disk and cannot be restored.',
      confirmDelete: 'Delete permanently',
      cancel: 'Cancel',
    }

    const CSS = `
      .saw-root{height:100%;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;padding:calc(28px + var(--dsh-frame-top-clearance,0px)) 0 20px;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-base,#fff)}
      .saw-inner{flex:1;min-height:0;width:100%;max-width:1180px;margin:0 auto;padding:0 24px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}
      .saw-head{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}
      .saw-title{margin:0;font-size:18px;line-height:26px;font-weight:600}
      .saw-sub{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}
      .saw-actions{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      .saw-btn{font:inherit;font-size:12px;line-height:18px;height:28px;padding:0 10px;border-radius:8px;cursor:pointer;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid var(--dsw-alias-border-l2,#d9dde3)}
      .saw-btn:hover{background:var(--dsw-alias-bg-layer-2,#f3f4f6)}
      .saw-btn:disabled{opacity:.55;cursor:default}
      .saw-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}
      .saw-btnDanger{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 45%,transparent)}
      .saw-note{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}
      .saw-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .saw-search{font:inherit;font-size:13px;height:30px;width:100%;box-sizing:border-box;padding:0 10px;border-radius:8px;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid var(--dsw-alias-border-l2,#d9dde3)}
      .saw-search:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}
      .saw-banner{padding:8px 10px;border-radius:8px;font-size:12px;line-height:18px;overflow-wrap:anywhere;border:1px solid var(--dsw-alias-border-l1,#e5e7eb);background:var(--dsw-alias-bg-layer-1,#fff)}
      .saw-banner[data-kind="error"]{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 40%,transparent)}
      .saw-toast{position:fixed;right:20px;bottom:20px;z-index:60;max-width:min(460px,calc(100vw - 40px));padding:10px 14px;border-radius:10px;font-size:12.5px;line-height:18px;overflow-wrap:anywhere;color:var(--dsw-alias-state-success-primary,#15803d);background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary,#15803d) 40%,transparent);box-shadow:0 12px 32px rgba(15,23,42,.18)}
      .saw-tableWrap{flex:1;min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l1,#e5e7eb);border-radius:12px;background:var(--dsw-alias-bg-layer-1,#fff)}
      .saw-table{width:100%;min-width:760px;table-layout:fixed;border-collapse:collapse}
      .saw-table th{position:sticky;top:0;z-index:1;text-align:left;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-1,#fff);padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#e5e7eb)}
      .saw-table td{padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#eef0f4);vertical-align:middle;font-size:13px;line-height:20px;overflow:hidden}
      .saw-colName{width:24%}
      .saw-colDesc{width:auto}
      .saw-colScope{width:22%}
      .saw-colState{width:92px}
      .saw-colActions{width:170px}
      .saw-row[data-disabled="true"] td{opacity:.68}
      .saw-row[data-disabled="true"] td.saw-colActions{opacity:1}
      .saw-row:hover td{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 4%,transparent)}
      .saw-name{display:block;width:100%;font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary,#1f2328);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .saw-desc{color:var(--dsw-alias-label-secondary,#5c6570);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
      .saw-where{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:nowrap}
      .saw-wherePath{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--dsw-alias-label-secondary,#5c6570)}
      .saw-badge{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;font-size:11px;line-height:20px;white-space:nowrap;flex:0 0 auto;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f3f4f6)}
      .saw-badge[data-state="disabled"]{color:var(--dsw-alias-state-warning-primary,#b45309);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#b45309) 12%,transparent)}
      .saw-badge[data-state="enabled"]{color:var(--dsw-alias-state-success-primary,#15803d);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#15803d) 12%,transparent)}
      .saw-rowActions{display:flex;gap:6px;flex-wrap:nowrap;align-items:center}
      .saw-mini{font:inherit;font-size:11.5px;line-height:16px;height:24px;padding:0 8px;border-radius:6px;cursor:pointer;white-space:nowrap;flex:0 0 auto;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid var(--dsw-alias-border-l2,#d9dde3)}
      .saw-mini:hover{background:var(--dsw-alias-bg-layer-2,#f3f4f6)}
      .saw-mini:disabled{opacity:.5;cursor:default}
      .saw-mini:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:1px}
      .saw-miniDanger{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 45%,transparent)}
      .saw-empty{padding:28px 16px;text-align:center;color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px}
      .saw-error{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:12px;font-size:13px;line-height:20px;border:1px solid var(--dsw-alias-state-error-primary,#dc2626)}
      .saw-errorText{margin:0;color:var(--dsw-alias-state-error-primary,#dc2626);overflow-wrap:anywhere}
      .saw-backdrop{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.38);padding:24px}
      .saw-modal{width:min(520px,100%);box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:18px 20px;border-radius:14px;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e5e7eb);box-shadow:0 18px 48px rgba(15,23,42,.24)}
      .saw-modalTitle{margin:0;font-size:15px;line-height:22px;font-weight:600}
      .saw-modalBody{margin:0;font-size:13px;line-height:20px;overflow-wrap:anywhere}
      .saw-modalError{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#dc2626);overflow-wrap:anywhere}
      .saw-modalFoot{display:flex;justify-content:flex-end;gap:8px}
      .saw-path{font-family:var(--ds-font-family-code,ui-monospace,Menlo,Consolas,monospace);font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-secondary,#5c6570);overflow-wrap:anywhere}
    `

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

    /** The last path segment of a workspace directory. */
    function workspaceLeaf(path) {
      if (typeof path !== 'string' || path === '') return ''
      const parts = path.split(/[\\/]+/).filter(Boolean)
      return parts[parts.length - 1] ?? path
    }

    /** Shape one Host row for the table. */
    function normalizeRow(value) {
      const path = typeof value.path === 'string' && value.path !== '' ? value.path : null
      const entry = typeof value.entry === 'string' && value.entry !== '' ? value.entry : null
      return {
        key: String(path ?? entry ?? value.name),
        name: value.name,
        description: typeof value.description === 'string' ? value.description : '',
        path,
        entry,
        state: value.state === 'disabled' ? 'disabled' : 'enabled',
        scope: value.scope === 'workspace' ? 'workspace' : 'user',
        workspace: typeof value.workspace === 'string' && value.workspace !== '' ? value.workspace : null,
        writable: value.writable === true,
        deletable: value.deletable === true,
        link: value.link === true,
      }
    }

    /** The sidebar icon: a small skill folder. */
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

    /** One destructive-action confirmation dialog. */
    function ConfirmDialog({ title, body, path, error, busy, labels, onCancel, onConfirm }) {
      const dialogRef = React.useRef(null)
      const cancelButtonRef = React.useRef(null)
      const busyRef = React.useRef(busy)
      const cancelRef = React.useRef(onCancel)
      busyRef.current = busy
      cancelRef.current = onCancel

      React.useEffect(() => {
        const previous = document.activeElement
        cancelButtonRef.current?.focus?.()
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            if (!busyRef.current) cancelRef.current?.()
            return
          }
          if (event.key !== 'Tab') return
          const container = dialogRef.current
          if (container === null) return
          const nodes = container.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
          )
          if (nodes.length === 0) return
          const first = nodes[0]
          const last = nodes[nodes.length - 1]
          const active = document.activeElement
          if (!container.contains(active)) {
            event.preventDefault()
            ;(event.shiftKey ? last : first).focus()
          } else if (event.shiftKey && active === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus()
          }
        }
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('keydown', onKey)
          if (previous !== null && previous !== undefined && typeof previous.focus === 'function') previous.focus()
        }
      }, [])

      return h('div', {
        className: 'saw-backdrop',
        role: 'presentation',
        onClick: (event) => {
          if (event.target === event.currentTarget && !busyRef.current) cancelRef.current?.()
        },
      },
      h('div', {
        ref: dialogRef,
        className: 'saw-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'saw-confirm-title',
      },
      h('h2', { className: 'saw-modalTitle', id: 'saw-confirm-title' }, title),
      h('p', { className: 'saw-modalBody' }, body),
      path === null || path === ''
        ? null
        : h('p', { className: 'saw-modalBody' }, h('code', { className: 'saw-path' }, path)),
      error === null || error === ''
        ? null
        : h('p', { className: 'saw-modalError', role: 'alert' }, labels.failed(error)),
      h('div', { className: 'saw-modalFoot' },
        h('button', {
          type: 'button',
          className: 'saw-btn',
          ref: cancelButtonRef,
          disabled: busy,
          onClick: () => { if (!busyRef.current) cancelRef.current?.() },
        }, labels.cancel),
        h('button', {
          type: 'button',
          className: 'saw-btn saw-btnDanger',
          disabled: busy,
          onClick: onConfirm,
        }, busy ? labels.busy : labels.confirmDelete))))
    }

    /** The Skills management page. */
    function SkillsPage(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const onBack = typeof props.onBack === 'function' ? props.onBack : null
      const [catalog, setCatalog] = React.useState({ status: 'loading', rows: [], error: null })
      const [query, setQuery] = React.useState('')
      const [busy, setBusy] = React.useState(null)
      const [banner, setBanner] = React.useState(null)
      const [pending, setPending] = React.useState(null)
      const [pendingError, setPendingError] = React.useState(null)
      const loadSeq = React.useRef(0)

      const load = React.useCallback(async () => {
        const seq = loadSeq.current + 1
        loadSeq.current = seq
        try {
          const response = await fetch(apiUrl(`${API}/skills`), { headers: { accept: 'application/json' }, cache: 'no-store' })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const body = await response.json()
          if (seq !== loadSeq.current) return false
          const rows = body !== null && typeof body === 'object' && Array.isArray(body.skills)
            ? body.skills.filter((row) => row !== null && typeof row === 'object' && typeof row.name === 'string').map(normalizeRow)
            : []
          setCatalog({ status: 'ready', rows, error: null })
          return true
        } catch (error) {
          if (seq !== loadSeq.current) return false
          setCatalog((previous) => ({
            ...previous,
            status: previous.rows.length === 0 ? 'error' : previous.status,
            error: messageOf(error),
          }))
          return false
        }
      }, [])

      React.useEffect(() => {
        load()
      }, [load])

      React.useEffect(() => {
        if (banner === null || banner.kind !== 'success') return undefined
        const timer = window.setTimeout(() => {
          setBanner((current) => (current === banner ? null : current))
        }, 3000)
        return () => window.clearTimeout(timer)
      }, [banner])

      const send = React.useCallback(async (route, payload, key) => {
        setBusy(key)
        try {
          const response = await fetch(apiUrl(`${API}/${route}`), {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              accept: 'application/json',
              [WRITE_HEADER]: '1',
            },
            body: JSON.stringify(payload),
          })
          let body = null
          try { body = await response.json() } catch {}
          if (!response.ok) {
            return {
              ok: false,
              error: body !== null && typeof body === 'object' && typeof body.message === 'string' && body.message !== ''
                ? body.message
                : `HTTP ${response.status}`,
            }
          }
          return { ok: true, payload: body }
        } catch (error) {
          return { ok: false, error: messageOf(error) }
        } finally {
          setBusy(null)
        }
      }, [])

      const toggle = React.useCallback(async (row) => {
        setBanner(null)
        const disable = row.state !== 'disabled'
        const result = await send('toggle', { path: row.path, disable }, row.key)
        if (!result.ok) {
          setBanner({ kind: 'error', text: t('failed', { message: result.error }) })
          return
        }
        await load()
        setBanner({ kind: 'success', text: disable ? t('toggledOff', { name: row.name }) : t('toggledOn', { name: row.name }) })
      }, [send, load, t])

      const askDelete = React.useCallback((row) => {
        setBanner(null)
        setPending(row)
        setPendingError(null)
      }, [])

      const closeDelete = React.useCallback(() => {
        setPending(null)
        setPendingError(null)
      }, [])

      const confirmDelete = React.useCallback(async () => {
        if (pending === null) return
        setPendingError(null)
        const row = pending
        const result = await send('delete', { path: row.path }, row.key)
        if (!result.ok) {
          setPendingError(result.error)
          return
        }
        setPending(null)
        await load()
        setBanner({ kind: 'success', text: t('deleted', { name: row.name }) })
      }, [pending, send, load, t])

      const needle = query.trim().toLowerCase()
      const visible = needle === ''
        ? catalog.rows
        : catalog.rows.filter((row) => [
          row.name,
          row.description,
          row.workspace ?? '',
        ].join('\n').toLowerCase().includes(needle))
      const enabledCount = catalog.rows.filter((row) => row.state === 'enabled').length
      const disabledCount = catalog.rows.length - enabledCount

      const table = h('div', { className: 'saw-tableWrap' },
        h('table', { className: 'saw-table' },
          h('thead', null,
            h('tr', null,
              h('th', { className: 'saw-colName', scope: 'col' }, t('colName')),
              h('th', { className: 'saw-colDesc', scope: 'col' }, t('colDescription')),
              h('th', { className: 'saw-colScope', scope: 'col' }, t('colScope')),
              h('th', { className: 'saw-colState', scope: 'col' }, t('colState')),
              h('th', { className: 'saw-colActions', scope: 'col' }, t('colActions')))),
          h('tbody', null, visible.map((row) => {
            const rowBusy = busy === row.key
            const blocked = busy !== null
            return h('tr', {
              key: row.key,
              className: 'saw-row',
              'data-disabled': row.state === 'disabled' ? 'true' : undefined,
            },
            h('td', null, h('span', { className: 'saw-name', title: row.name }, row.name)),
            h('td', null, h('span', { className: 'saw-desc', title: row.description }, row.description === '' ? '—' : row.description)),
            h('td', null, h('div', { className: 'saw-where' },
              h('span', { className: 'saw-badge' }, t(row.scope === 'workspace' ? 'scopeWorkspace' : 'scopeUser')),
              row.workspace === null
                ? null
                : h('span', { className: 'saw-wherePath', title: row.workspace }, workspaceLeaf(row.workspace)))),
            h('td', null, h('span', { className: 'saw-badge', 'data-state': row.state },
              t(row.state === 'disabled' ? 'stateDisabled' : 'stateEnabled'))),
            h('td', { className: 'saw-colActions' }, h('div', { className: 'saw-rowActions' },
              row.writable
                ? h('button', {
                  type: 'button',
                  className: 'saw-mini',
                  disabled: blocked,
                  onClick: () => { void toggle(row) },
                }, rowBusy ? t('busy') : t(row.state === 'disabled' ? 'enable' : 'disable'))
                : null,
              row.deletable
                ? h('button', {
                  type: 'button',
                  className: 'saw-mini saw-miniDanger',
                  disabled: blocked,
                  onClick: () => askDelete(row),
                }, t('remove'))
                : null,
              !row.writable && !row.deletable
                ? h('span', { className: 'saw-note' }, t(row.link ? 'linkBadge' : 'readonly'))
                : null)))
          }))))

      let body
      if (catalog.status === 'loading' && catalog.rows.length === 0) {
        body = h('div', { className: 'saw-empty' }, t('loading'))
      } else if (catalog.status === 'error') {
        body = h('div', { className: 'saw-error', role: 'alert' },
          h('p', { className: 'saw-errorText' }, t('failed', { message: catalog.error ?? '' })),
          h('div', null, h('button', { type: 'button', className: 'saw-btn', onClick: () => { void load() } }, t('retry'))))
      } else {
        body = h(React.Fragment, null,
          catalog.error === null
            ? null
            : h('div', { className: 'saw-error', role: 'alert' },
              h('p', { className: 'saw-errorText' }, t('failed', { message: catalog.error })),
              h('div', null, h('button', { type: 'button', className: 'saw-btn', onClick: () => { void load() } }, t('retry')))),
          visible.length === 0
            ? h('div', { className: 'saw-empty' }, t(catalog.rows.length === 0 ? 'emptyCatalog' : 'emptySearch'))
            : table)
      }

      const labels = {
        cancel: t('cancel'),
        busy: t('busy'),
        confirmDelete: t('confirmDelete'),
        failed: (message) => t('failed', { message }),
      }

      return h('div', { className: 'saw-root' },
        h('style', null, CSS),
        h('div', { className: 'saw-inner' },
          h('div', { className: 'saw-head' },
            h('div', null,
              h('h1', { className: 'saw-title' }, t('title')),
              h('p', { className: 'saw-sub' }, t('subtitle', {
                count: String(catalog.rows.length),
                enabled: String(enabledCount),
                disabled: String(disabledCount),
              }))),
            h('div', { className: 'saw-actions' },
              onBack === null ? null : h('button', { type: 'button', className: 'saw-btn', onClick: onBack }, t('back')),
              h('button', { type: 'button', className: 'saw-btn', disabled: busy !== null || catalog.status === 'loading', onClick: () => { void load() } }, t('refresh')))),
          h('p', { className: 'saw-note' }, t('scopeNote')),
          h('div', { className: 'saw-toolbar' },
            h('input', {
              type: 'search',
              className: 'saw-search',
              value: query,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchLabel'),
              onChange: (event) => setQuery(event.target.value),
            })),
          banner === null || banner.kind !== 'error'
            ? null
            : h('div', {
              className: 'saw-banner',
              'data-kind': banner.kind,
              role: 'alert',
            }, banner.text),
          body),
        pending === null
          ? null
          : h(ConfirmDialog, {
            title: t('confirmTitle'),
            body: t('confirmBody', { name: pending.name }),
            path: pending.entry ?? pending.path,
            error: pendingError,
            busy: busy !== null,
            labels,
            onCancel: closeDelete,
            onConfirm: () => { void confirmDelete() },
          }),
        banner !== null && banner.kind === 'success'
          ? h('div', { className: 'saw-toast', role: 'status' }, banner.text)
          : null)
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'skills-atlas: dictionaries')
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
          inject: () => ({ t, onBack: backToConversation }),
        }, SkillsPage))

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
        }, 'skills-atlas: release the page and its sidebar row')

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
        }, 'skills-atlas: release its own panel on unload')
      },
    }
  },
})
