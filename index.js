/**
 * Host half of the DSH Skills manager.
 *
 * Lists skills in the user-level and workspace-level skill roots, and serves
 * two guarded mutations:
 *  - enable/disable by renaming the instruction file (`SKILL.md` ⇄
 *    `SKILL.md.disabled`);
 *  - permanent deletion of user-installed skills.
 *
 * Only the six writable skill roots are read or changed. Plugin-bundled skills,
 * npm package internals and other DSH profiles stay out of scope.
 */
import { lstat, readFile, readdir, rename, rm, stat, unlink } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { homedir } from 'node:os'

/** Route root owned by this package. */
export const ROUTE_ROOT = '/skills-atlas'

/** Instruction file name inside a skill directory. */
const INSTRUCTION = 'SKILL.md'

/** Suffix a disabled instruction file carries. */
const DISABLED_SUFFIX = '.disabled'

/** Upper bound for one inventory sweep. */
const MAX_ROWS = 5000

/** Largest request body a write route accepts. */
const MAX_BODY_BYTES = 64 * 1024

/** A skill entry accepts this request header. */
export const WRITE_HEADER = 'x-dsh-skills-atlas'

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
}

/**
 * Build one JSON response.
 * @param {number} status - HTTP status.
 * @param {unknown} body - JSON payload.
 * @returns {Response} the response.
 */
function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS })
}

/**
 * Read a short message from an unknown failure.
 * @param {unknown} error - the thrown value.
 * @returns {string} the message.
 */
export function messageOf(error) {
  if (error !== null && typeof error === 'object') {
    const message = /** @type {{ message?: unknown }} */ (error).message
    if (typeof message === 'string' && message !== '') return message
  }
  return String(error)
}

/** Compare two paths the way this platform does. */
function samePath(left, right) {
  return process.platform === 'win32'
    ? resolve(left).toLowerCase() === resolve(right).toLowerCase()
    : resolve(left) === resolve(right)
}

/** Whether `child` sits directly inside `parent`. */
function isDirectChild(parent, child) {
  return samePath(dirname(resolve(child)), parent)
}

/**
 * Parse the small YAML subset skill frontmatter uses (flat scalar keys only).
 * @param {string} text - the raw file.
 * @returns {{ data: Record<string, string>, body: string } | null} frontmatter, or null.
 */
export function frontmatterOf(text) {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (match === null) return null
  const data = {}
  const lines = match[1].split(/\r?\n/)
  for (let index = 0; index < lines.length; index += 1) {
    const pair = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(lines[index])
    if (pair === null) continue
    let value = pair[2].trim()
    if (/^[|>][+-]?$/.test(value)) {
      const folded = value.startsWith('>')
      const parts = []
      while (index + 1 < lines.length && (lines[index + 1].trim() === '' || /^\s/.test(lines[index + 1]))) {
        index += 1
        parts.push(lines[index].replace(/^\s+/, ''))
      }
      value = parts.join(folded ? ' ' : '\n').trim()
    } else {
      value = value.replace(/^['"]/, '').replace(/['"]$/, '')
    }
    data[pair[1]] = value
  }
  return { data, body: text.slice(match[0].length) }
}

/**
 * The home directories this host resolves.
 * @returns {{ dshHome: string, agentsHome: string }} absolute homes.
 */
export function homes() {
  return {
    dshHome: process.env.DSH_HOME ?? join(homedir(), '.dsh'),
    agentsHome: process.env.DSH_AGENTS_HOME ?? join(homedir(), '.agents'),
  }
}

/**
 * The user and workspace skill roots the page may list and change.
 * @param {{ dshHome: string, agentsHome: string, workspaces: string[] }} options - homes and workspaces.
 * @returns {any[]} roots.
 */
export function mutationRoots(options) {
  const roots = [
    { root: join(options.dshHome, 'skills'), scope: 'user', deletable: true, writable: true, workspace: null },
    { root: join(options.agentsHome, 'skills'), scope: 'user', deletable: true, writable: true, workspace: null },
  ]
  for (const workspace of options.workspaces) {
    roots.push({ root: join(workspace, '.dsh', 'skills'), scope: 'workspace', deletable: false, writable: true, workspace })
    roots.push({ root: join(workspace, '.agents', 'skills'), scope: 'workspace', deletable: false, writable: true, workspace })
  }
  return roots
}

/**
 * Directories one workspace contributes as skill roots.
 *
 * DSH 0.4 moved workspace directories into the workspace's default
 * environment (`workspaceRegistry.environments`). Older releases kept a
 * single `workspace.path`. Read both shapes so the plugin supports either.
 * @param {any} registry - workspace registry, optionally with environments.
 * @param {any} workspace - one workspace entity.
 * @returns {string[]} absolute directory paths.
 */
export function workspaceDirectories(registry, workspace) {
  if (workspace === null || typeof workspace !== 'object') return []
  const found = []
  if (typeof workspace.path === 'string' && workspace.path !== '') found.push(workspace.path)
  if (typeof workspace.defaultEnvironmentId === 'string' && workspace.defaultEnvironmentId !== '') {
    let environment
    try {
      environment = registry?.environments?.get?.(workspace.defaultEnvironmentId)
    } catch {
      environment = undefined
    }
    if (environment !== null && typeof environment === 'object' && Array.isArray(environment.resources)) {
      for (const resource of environment.resources) {
        if (resource !== null && typeof resource === 'object' && resource.kind === 'dir'
          && typeof resource.path === 'string' && resource.path !== '') {
          found.push(resource.path)
        }
      }
    }
  }
  return found
}

/**
 * Resolve one entry's filesystem kind without following symlinks, then follow
 * the link only to inspect its target.
 * @param {string} path - directory or file entry.
 * @returns {Promise<{ entry: string, kind: 'dir' | 'file', link: boolean } | null>} facts.
 */
async function entryFacts(path) {
  const lst = await lstat(path).catch(() => null)
  if (lst === null) return null
  const link = lst.isSymbolicLink()
  const info = link ? await stat(path).catch(() => null) : lst
  if (info === null) return null
  if (info.isDirectory()) return { entry: path, kind: 'dir', link }
  if (info.isFile()) return { entry: path, kind: 'file', link }
  return null
}

/**
 * Project one scanned entry into the page row.
 * @param {any} root - the root facts the entry belongs to.
 * @param {{ entry: string, kind: 'dir' | 'file', link: boolean }} facts - entry facts.
 * @param {string} file - the instruction file path.
 * @param {string} text - the instruction file content.
 * @param {'enabled' | 'disabled'} state - current state.
 * @returns {any} the row.
 */
function rowFor(root, facts, file, text, state) {
  const parsed = frontmatterOf(text)
  const data = parsed !== null ? parsed.data : {}
  const base = facts.kind === 'dir'
    ? basename(facts.entry)
    : basename(facts.entry).replace(/\.md(?:\.disabled)?$/, '')
  const name = typeof data.name === 'string' && data.name.trim() !== '' ? data.name.trim() : base
  return {
    name,
    description: typeof data.description === 'string' ? data.description : '',
    path: file,
    entry: facts.entry,
    kind: facts.kind,
    state,
    scope: root.scope,
    workspace: root.workspace ?? null,
    writable: root.writable === true && !facts.link,
    deletable: root.deletable === true && !facts.link,
    link: facts.link,
  }
}

/**
 * Inspect one candidate entry inside a root.
 * @param {string} path - entry path.
 * @param {any} root - the root being swept.
 * @param {any[]} rows - destination.
 * @returns {Promise<void>}
 */
async function inspectEntry(path, root, rows) {
  const facts = await entryFacts(path)
  if (facts === null) return
  if (facts.kind === 'dir') {
    for (const suffix of ['', DISABLED_SUFFIX]) {
      const file = join(facts.entry, `${INSTRUCTION}${suffix}`)
      const text = await readFile(file, 'utf8').catch(() => null)
      if (text === null) continue
      rows.push(rowFor(root, facts, file, text, suffix === '' ? 'enabled' : 'disabled'))
      return
    }
    return
  }
  if (!path.endsWith('.md') && !path.endsWith(`.md${DISABLED_SUFFIX}`)) return
  const text = await readFile(path, 'utf8').catch(() => null)
  if (text === null) return
  rows.push(rowFor(root, facts, path, text, path.endsWith(DISABLED_SUFFIX) ? 'disabled' : 'enabled'))
}

/**
 * Sweep one skill root for directory and flat-file entries.
 * @param {any} root - root facts.
 * @param {any[]} rows - destination.
 * @returns {Promise<void>}
 */
async function sweepRoot(root, rows) {
  let entries
  try {
    entries = await readdir(root.root, { withFileTypes: true })
  } catch {
    return
  }
  entries.sort((left, right) => left.name.localeCompare(right.name))
  for (const entry of entries) {
    if (rows.length >= MAX_ROWS) return
    if (entry.name.startsWith('.')) continue
    const path = join(root.root, entry.name)
    if (entry.isDirectory() || entry.isSymbolicLink()) {
      await inspectEntry(path, root, rows)
      continue
    }
    if (entry.name.endsWith('.md') || entry.name.endsWith(`.md${DISABLED_SUFFIX}`)) {
      await inspectEntry(path, root, rows)
    }
  }
}

/**
 * List skills from every supplied root.
 * @param {any[]} roots - user and workspace roots.
 * @returns {Promise<any[]>} rows sorted by name.
 */
export async function inventory(roots) {
  const rows = []
  for (const root of roots) await sweepRoot(root, rows)
  return rows.sort((left, right) => left.name.localeCompare(right.name)
    || String(left.path ?? '').localeCompare(String(right.path ?? '')))
}

/**
 * Locate the writable owner of one skill entry path.
 * @param {string} path - the instruction file, or the entry itself.
 * @param {any[]} roots - mutation roots.
 * @returns {Promise<any | null>} owner facts.
 */
export async function ownerOf(path, roots) {
  if (typeof path !== 'string' || path === '') return null
  const raw = resolve(path)
  const candidates = basename(raw).startsWith(INSTRUCTION) ? [dirname(raw), raw] : [raw]
  for (const candidate of candidates) {
    for (const root of roots) {
      if (!isDirectChild(root.root, candidate)) continue
      const facts = await entryFacts(candidate)
      if (facts === null) continue
      return { ...root, ...facts }
    }
  }
  return null
}

/**
 * Resolve the instruction file an entry currently exposes.
 * @param {any} owner - owner facts from {@link ownerOf}.
 * @returns {Promise<{ file: string, state: 'enabled' | 'disabled' } | null>} file and state.
 */
export async function instructionOf(owner) {
  if (owner.kind === 'dir') {
    for (const suffix of ['', DISABLED_SUFFIX]) {
      const file = join(owner.entry, `${INSTRUCTION}${suffix}`)
      const exists = await lstat(file).then(() => true, () => false)
      if (exists) return { file, state: suffix === DISABLED_SUFFIX ? 'disabled' : 'enabled' }
    }
    return null
  }
  for (const suffix of ['', DISABLED_SUFFIX]) {
    if (!owner.entry.endsWith(`.md${suffix}`)) continue
    return { file: owner.entry, state: suffix === DISABLED_SUFFIX ? 'disabled' : 'enabled' }
  }
  return null
}

/**
 * Disable or restore one skill entry by renaming its instruction file only.
 * @param {string} path - the instruction file or the entry.
 * @param {boolean} disable - true to disable.
 * @param {any[]} roots - mutation roots.
 * @returns {Promise<{ state: string, path: string }>} outcome.
 */
export async function toggleSkill(path, disable, roots) {
  const owner = await ownerOf(path, roots)
  if (owner === null) throw new Error('path is not a skill entry of a known root')
  if (owner.link) throw new Error('linked skills are read-only')
  if (owner.writable !== true) throw new Error('this entry is read-only')
  const current = await instructionOf(owner)
  if (current === null) throw new Error('no instruction file found')
  if ((current.state === 'disabled') === disable) {
    throw new Error(disable ? 'skill is already disabled' : 'skill is already enabled')
  }
  const destination = disable ? `${current.file}${DISABLED_SUFFIX}` : current.file.replace(/\.disabled$/, '')
  const exists = await lstat(destination).then(() => true, () => false)
  if (exists) throw new Error(`destination already exists: ${destination}`)
  await rename(current.file, destination)
  return { state: disable ? 'disabled' : 'enabled', path: destination }
}

/**
 * Permanently delete one user-installed skill entry.
 * @param {string} path - the instruction file or the entry.
 * @param {any[]} roots - mutation roots.
 * @returns {Promise<{ deleted: true, path: string }>} outcome.
 */
export async function deleteSkill(path, roots) {
  const owner = await ownerOf(path, roots)
  if (owner === null) throw new Error('path is not a skill entry of a known root')
  if (owner.link) throw new Error('linked skills cannot be deleted')
  if (owner.deletable !== true) throw new Error('only user-installed skills can be deleted')
  if (await instructionOf(owner) === null) throw new Error('no instruction file found')
  if (owner.kind === 'dir') await rm(owner.entry, { recursive: true })
  else await unlink(owner.entry)
  return { deleted: true, path: owner.entry }
}

/**
 * Reject a mutation request that did not come from this loopback page.
 * @param {any} request - Web-Request-shaped request.
 * @returns {string | null} a refusal reason, or null when admitted.
 */
export function guard(request) {
  const url = new URL(request.url)
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(url.hostname)) return 'loopback-only'
  if (request.method !== 'POST') return 'method-not-allowed'
  if (request.headers.get(WRITE_HEADER) !== '1') return 'missing-write-header'
  if (!/^application\/json/i.test(request.headers.get('content-type') ?? '')) return 'content-type'
  const origin = request.headers.get('origin')
  if (origin !== null && origin !== `${url.protocol}//${url.host}`) return 'cross-origin'
  return null
}

/**
 * Mount the Skills manager routes.
 * @param {any} ctx - plugin context.
 * @returns {void}
 */
export function apply(ctx) {
  ctx.inject(['webServer'], (scoped) => {
    let hostCtx
    scoped.inject(['workspaceRegistry', 'workingDirectory'], (inner) => {
      hostCtx = inner
      return () => {
        if (hostCtx === inner) hostCtx = undefined
      }
    })

    /** Workspaces the manager scans. The current working directory comes first. */
    const workspaceRoots = () => {
      const inner = hostCtx
      if (inner === undefined) return []
      const found = []
      try {
        const workingDirectory = inner.workingDirectory
        if (workingDirectory !== undefined && typeof workingDirectory.defaultDirectory === 'string'
          && workingDirectory.defaultDirectory !== '') {
          found.push(workingDirectory.defaultDirectory)
        }
      } catch {
        // A host without a working directory still has the user-level roots.
      }
      try {
        const registry = inner.workspaceRegistry
        if (registry !== undefined && typeof registry.list === 'function') {
          for (const workspace of registry.list()) {
            found.push(...workspaceDirectories(registry, workspace))
          }
        }
      } catch {
        // Registered workspaces are optional enrichment.
      }
      return [...new Set(found)]
    }

    const rootsNow = () => mutationRoots({ ...homes(), workspaces: workspaceRoots() })

    let tail = Promise.resolve()
    const enqueue = (/** @type {() => Promise<any>} */ operation) => {
      const result = tail.then(operation)
      tail = result.then(() => undefined, () => undefined)
      return result
    }

    const listHandler = async (request) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return json(405, { error: 'method-not-allowed' })
      }
      try {
        return json(200, { skills: await inventory(rootsNow()) })
      } catch (error) {
        return json(500, { error: 'skill-scan-failed', message: messageOf(error) })
      }
    }

    const bodyOf = async (request) => {
      try {
        return await request.json()
      } catch {
        return null
      }
    }

    const toggleHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      if (body === null || typeof body !== 'object' || Array.isArray(body)
        || typeof body.path !== 'string' || body.path === '' || typeof body.disable !== 'boolean') {
        return json(400, { error: 'bad-request', message: 'path and boolean disable are required' })
      }
      try {
        return json(200, await enqueue(() => toggleSkill(body.path, body.disable, rootsNow())))
      } catch (error) {
        return json(400, { error: 'toggle-failed', message: messageOf(error) })
      }
    }

    const deleteHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      if (body === null || typeof body !== 'object' || Array.isArray(body)
        || typeof body.path !== 'string' || body.path === '') {
        return json(400, { error: 'bad-request', message: 'path is required' })
      }
      try {
        return json(200, await enqueue(() => deleteSkill(body.path, rootsNow())))
      } catch (error) {
        return json(400, { error: 'delete-failed', message: messageOf(error) })
      }
    }

    /**
     * Build the Web-Request-shaped object the route handlers read from a Node request.
     * @param {any} req - IncomingMessage.
     * @param {string} bodyText - collected body.
     * @returns {any} request-like object.
     */
    const requestShim = (req, bodyText) => ({
      method: req.method,
      url: `http://${req.headers.host ?? '127.0.0.1'}${req.url ?? '/'}`,
      headers: {
        get(name) {
          const value = req.headers[String(name).toLowerCase()]
          if (value === undefined) return null
          return Array.isArray(value) ? value.join(', ') : String(value)
        },
      },
      signal: undefined,
      json: async () => (bodyText === '' ? null : JSON.parse(bodyText)),
    })

    const mount = (path, resource) => {
      scoped.effect(() => {
        try {
          return scoped.webServer.register({ kind: 'exact', path, resource })
        } catch (error) {
          ctx.logger?.warn?.(`skills-atlas: route "${path}" was not registered: ${messageOf(error)}`)
          return () => {}
        }
      }, `skills-atlas: ${path}`)
    }

    const mountWrite = (path, handle) => {
      scoped.effect(() => {
        try {
          return scoped.webServer.register({
            kind: 'exact',
            path,
            handler: async (req, res) => {
              const chunks = []
              let size = 0
              let tooLarge = false
              for await (const chunk of req) {
                size += chunk.length
                if (size > MAX_BODY_BYTES) {
                  tooLarge = true
                  break
                }
                chunks.push(chunk)
              }
              let response
              if (tooLarge) {
                response = json(413, { error: 'body-too-large' })
              } else {
                try {
                  response = await handle(requestShim(req, Buffer.concat(chunks).toString('utf8')))
                } catch (error) {
                  response = json(400, { error: 'bad-request', message: messageOf(error) })
                }
              }
              res.writeHead(response.status, Object.fromEntries(response.headers))
              res.end(await response.text())
            },
          })
        } catch (error) {
          ctx.logger?.warn?.(`skills-atlas: route "${path}" was not registered: ${messageOf(error)}`)
          return () => {}
        }
      }, `skills-atlas: ${path}`)
    }

    mount(`${ROUTE_ROOT}/skills`, listHandler)
    mountWrite(`${ROUTE_ROOT}/toggle`, toggleHandler)
    mountWrite(`${ROUTE_ROOT}/delete`, deleteHandler)
  })
}
