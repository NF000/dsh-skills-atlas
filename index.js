/**
 * Host half of DSH Skills Atlas.
 *
 * Two jobs:
 *  1. Describe every skill this installation can reach: the registry catalog
 *     (bundled, runtime, project, user) merged with a bounded filesystem sweep
 *     of the four writable roots, their disabled markers, and the skill files
 *     shipped by each profile's packages.
 *  2. Serve the page's guarded mutations. Disabling renames only the
 *     instruction file (`SKILL.md` → `SKILL.md.disabled`), so no directory ever
 *     moves and the provider simply stops discovering the entry. Deleting moves
 *     a user-installed entry into a trash directory that can be restored.
 *
 * Every write path is confined to a known root, rejects symbolic links, and
 * checks the request's loopback origin before touching the filesystem.
 */
import { lstat, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { homedir } from 'node:os'

/** Route root owned by this package. */
export const ROUTE_ROOT = '/skills-atlas'

/** Instruction file name inside a skill directory. */
const INSTRUCTION = 'SKILL.md'

/** Suffix a disabled instruction file carries. */
const DISABLED_SUFFIX = '.disabled'

/** Largest instruction file returned in full. */
const MAX_INSTRUCTION_BYTES = 2 * 1024 * 1024

/** Largest request body a write route accepts. */
const MAX_BODY_BYTES = MAX_INSTRUCTION_BYTES + 64 * 1024

/** Upper bound for one sweep. */
const MAX_ROWS = 5000

/** Trash entries retained before the oldest are pruned. */
const TRASH_KEEP = 50

/** Shortest description the spec check accepts without a warning. */
const MIN_DESCRIPTION_LENGTH = 20

/** A skill entry is written back as this exact request header. */
export const WRITE_HEADER = 'x-dsh-skills-atlas'

/** Directories inside a package that never hold a shippable skill. */
const SKIP_PACKAGE_DIRS = new Set([
  'node_modules', 'dist', 'lib', 'src', 'test', 'tests', '__tests__', 'coverage', '.git', '.github',
  'examples', 'example', 'samples', 'sample', 'demo', 'demos', 'fixtures',
])

/** Sources the filesystem provider reports for a project skill root. */
const WORKSPACE_SOURCES = new Set(['project-dsh', 'project-agents'])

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

/** Whether `child` sits anywhere inside `parent`. */
function isInside(parent, child) {
  const base = resolve(parent)
  const target = resolve(child)
  if (base === target) return true
  const rel = relative(base, target)
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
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
 * Validate the parts of a skill file the spec requires.
 * @param {string} content - proposed file content.
 * @returns {{ name: string, description: string }} parsed facts.
 * @throws {Error} when the content violates the spec.
 */
export function validateSkillContent(content) {
  const parsed = frontmatterOf(typeof content === 'string' ? content : '')
  if (parsed === null) throw new Error('frontmatter must start with a "---" block')
  const name = parsed.data.name
  const description = parsed.data.description
  if (typeof name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    throw new Error('frontmatter.name must be kebab-case (lowercase letters, digits, hyphens)')
  }
  if (typeof description !== 'string' || description.trim() === '') {
    throw new Error('frontmatter.description must not be empty')
  }
  return { name, description }
}

/** Collapse a source label into one of the page's scope categories. */
export function categoryOf(source) {
  if (source === 'user-dsh' || source === 'user-agents') return 'user'
  if (typeof source === 'string' && WORKSPACE_SOURCES.has(source)) return 'workspace'
  if (source === 'bundled' || source === 'runtime') return 'plugin'
  if (source === 'npm-package') return 'external'
  return 'other'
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
 * The four writable skill roots plus their ownership facts.
 * @param {{ dshHome: string, agentsHome: string, workspaces: string[] }} options - homes and workspaces.
 * @returns {any[]} roots.
 */
export function mutationRoots(options) {
  const roots = [
    { root: join(options.dshHome, 'skills'), source: 'user-dsh', scope: 'user', deletable: true, writable: true, workspace: null },
    { root: join(options.agentsHome, 'skills'), source: 'user-agents', scope: 'user', deletable: true, writable: true, workspace: null },
  ]
  for (const workspace of options.workspaces) {
    roots.push({ root: join(workspace, '.dsh', 'skills'), source: 'project-dsh', scope: 'workspace', deletable: false, writable: true, workspace })
    roots.push({ root: join(workspace, '.agents', 'skills'), source: 'project-agents', scope: 'workspace', deletable: false, writable: true, workspace })
  }
  return roots
}

/**
 * Collect the spec problems one entry has, from the page's point of view.
 * @param {any} options - parsed frontmatter, entry kind, directory name and link state.
 * @returns {string[]} machine codes the page localizes.
 */
function issuesOf(options) {
  const issues = []
  const data = options.data ?? {}
  if (options.parsed === false) issues.push('no-frontmatter')
  const name = typeof data.name === 'string' ? data.name : ''
  if (name === '') issues.push('missing-name')
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) issues.push('invalid-name')
  const description = typeof data.description === 'string' ? data.description.trim() : ''
  if (description === '') issues.push('missing-description')
  else if (description.length < MIN_DESCRIPTION_LENGTH) issues.push('short-description')
  // A package names its own folders; only the roots this page owns are held to
  // the folder-name rule.
  const owned = options.category === 'user' || options.category === 'workspace'
  if (owned && name !== '') {
    const folder = options.kind === 'dir'
      ? basename(options.entry)
      : basename(options.entry).replace(/\.md(\.disabled)?$/, '')
    if (name !== folder) issues.push('name-mismatch')
  }
  if (options.link === true) issues.push('link')
  return issues
}

/**
 * Describe one directory or flat-file skill entry.
 * @param {any} options - entry facts.
 * @returns {any} the row.
 */
function rowFor(options) {
  const parsed = options.text === null ? null : frontmatterOf(options.text)
  const data = parsed === null ? {} : parsed.data
  const fallback = options.kind === 'dir'
    ? basename(options.entry)
    : basename(options.entry).replace(/\.md$/, '')
  const name = typeof data.name === 'string' && data.name !== '' ? data.name : fallback
  const issues = issuesOf({
    parsed: parsed !== null,
    data,
    kind: options.kind,
    entry: options.entry,
    link: options.link === true,
    category: categoryOf(options.source),
  })
  return {
    name,
    description: typeof data.description === 'string' ? data.description : '',
    whenToUse: typeof data.whenToUse === 'string' && data.whenToUse !== '' ? data.whenToUse : null,
    path: options.file,
    entry: options.entry,
    kind: options.kind,
    state: options.state,
    source: options.source,
    category: categoryOf(options.source),
    profile: options.profile ?? null,
    workspace: options.workspace ?? null,
    writable: options.writable === true,
    deletable: options.deletable === true,
    editable: options.writable === true,
    link: options.link === true,
    origin: options.origin ?? 'disk',
    issues,
  }
}

/**
 * Inspect one candidate entry inside a root.
 * @param {any} options - candidate facts.
 * @returns {Promise<any | null>} the row, or null when not a skill.
 */
async function inspectEntry(options) {
  const lst = await lstat(options.entry).catch(() => null)
  if (lst === null) return null
  const link = lst.isSymbolicLink()
  const info = link ? await stat(options.entry).catch(() => null) : lst
  if (info === null) return null
  const writable = link ? false : options.writable === true
  if (options.kind === 'dir') {
    for (const [suffix, state] of [['', 'enabled'], [DISABLED_SUFFIX, 'disabled']]) {
      const file = join(options.entry, `${INSTRUCTION}${suffix}`)
      const text = await readFile(file, 'utf8').catch(() => null)
      if (text === null) continue
      return rowFor({ ...options, file, text, state, link, writable })
    }
    return null
  }
  for (const [suffix, state] of [['', 'enabled'], [DISABLED_SUFFIX, 'disabled']]) {
    if (!options.entry.endsWith(`.md${suffix}`)) continue
    const text = await readFile(options.entry, 'utf8').catch(() => null)
    if (text === null) continue
    return rowFor({ ...options, file: options.entry, text, state, link, writable })
  }
  return null
}

/**
 * Sweep one skill root for directory and flat-file entries.
 * @param {any} root - mutation root facts.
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
    if (entry.isDirectory()) {
      const row = await inspectEntry({
        entry: path, kind: 'dir', source: root.source, workspace: root.workspace,
        writable: root.writable, deletable: root.deletable,
      })
      if (row !== null) rows.push(row)
      continue
    }
    if (!entry.name.endsWith('.md') && !entry.name.endsWith(`.md${DISABLED_SUFFIX}`)) continue
    const row = await inspectEntry({
      entry: path, kind: 'file', source: root.source, workspace: root.workspace,
      writable: root.writable, deletable: root.deletable,
    })
    if (row !== null) rows.push(row)
  }
}

/** Per-package sweep cache: packageRoot → { mtimeMs, rows }. */
const packageCache = new Map()

/**
 * Package directories of one profile that can ship skills.
 * @param {string} profileDir - profile directory.
 * @returns {Promise<string[]>} absolute package roots.
 */
export async function packageRootsOf(profileDir) {
  const roots = []
  const nodeModules = join(profileDir, 'node_modules')
  try {
    for (const entry of await readdir(nodeModules, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      if (entry.name.startsWith('@')) {
        const scoped = await readdir(join(nodeModules, entry.name), { withFileTypes: true }).catch(() => [])
        for (const child of scoped) {
          if (child.isDirectory()) roots.push(join(nodeModules, entry.name, child.name))
        }
        continue
      }
      roots.push(join(nodeModules, entry.name))
    }
  } catch {
    // A profile without node_modules contributes no package skills.
  }
  const created = join(profileDir, 'created-plugins')
  for (const entry of await readdir(created, { withFileTypes: true }).catch(() => [])) {
    if (entry.isDirectory()) roots.push(join(created, entry.name))
  }
  return roots
}

/**
 * Sweep one package for shipped skills, reusing a cache keyed by its mtime.
 * @param {string} packageRoot - package directory.
 * @param {string} profile - profile name.
 * @param {any[]} rows - destination.
 * @returns {Promise<void>}
 */
async function sweepPackage(packageRoot, profile, rows) {
  let mtimeMs = 0
  try {
    mtimeMs = (await stat(packageRoot)).mtimeMs
  } catch {
    return
  }
  const cached = packageCache.get(packageRoot)
  if (cached !== undefined && cached.mtimeMs === mtimeMs) {
    for (const row of cached.rows) rows.push(row)
    return
  }
  const local = []
  const push = async (entry, kind) => {
    if (local.length >= MAX_ROWS) return
    const row = await inspectEntry({
      entry, kind, source: 'npm-package', profile, writable: true, deletable: false, origin: 'external',
    })
    if (row !== null) local.push(row)
  }
  for (const [file, kind] of [
    [join(packageRoot, INSTRUCTION), 'file'],
    [join(packageRoot, `${INSTRUCTION}${DISABLED_SUFFIX}`), 'file'],
  ]) {
    const text = await readFile(file, 'utf8').catch(() => null)
    if (text === null) continue
    const row = rowFor({
      entry: file, file, text, kind: 'file', state: file.endsWith(DISABLED_SUFFIX) ? 'disabled' : 'enabled',
      source: 'npm-package', profile, writable: true, deletable: false, origin: 'external',
    })
    local.push(row)
  }
  const skip = (name) => name.startsWith('.') || SKIP_PACKAGE_DIRS.has(name)
  for (const entry of await readdir(packageRoot, { withFileTypes: true }).catch(() => [])) {
    if (local.length >= MAX_ROWS) break
    if (!entry.isDirectory() || skip(entry.name)) continue
    const first = join(packageRoot, entry.name)
    await push(first, 'dir')
    if (local.some((row) => row.entry === first)) continue
    for (const child of await readdir(first, { withFileTypes: true }).catch(() => [])) {
      if (local.length >= MAX_ROWS) break
      if (!child.isDirectory() || skip(child.name)) continue
      await push(join(first, child.name), 'dir')
    }
  }
  packageCache.set(packageRoot, { mtimeMs, rows: local })
  for (const row of local) rows.push(row)
}

/**
 * Drop one cache entry after a mutation inside a package.
 * @param {string} path - any path inside the package.
 * @param {string[]} packageRoots - known package roots.
 * @returns {void}
 */
function invalidatePackage(path, packageRoots) {
  for (const root of packageRoots) {
    if (isInside(root, path)) packageCache.delete(root)
  }
}

/**
 * Merge registry rows with the filesystem sweep.
 * @param {any} options - registry rows, roots, profiles.
 * @returns {Promise<any[]>} de-duplicated rows.
 */
export async function inventory(options) {
  const rows = [...options.registryRows]
  for (const root of options.roots) await sweepRoot(root, rows)
  for (const profile of options.profiles) {
    for (const packageRoot of await packageRootsOf(profile.dir)) {
      await sweepPackage(packageRoot, profile.name, rows)
    }
  }
  const merged = new Map()
  for (const row of rows) {
    const key = `${typeof row.path === 'string' ? row.path.toLowerCase() : ''}\u0000${row.name}`
    const existing = merged.get(key)
    if (existing === undefined) {
      merged.set(key, row)
      continue
    }
    merged.set(key, {
      ...row,
      ...existing,
      state: row.state ?? existing.state,
      writable: existing.writable || row.writable,
      deletable: existing.deletable || row.deletable,
      editable: existing.editable || row.editable,
      profile: existing.profile ?? row.profile,
      workspace: existing.workspace ?? row.workspace,
    })
  }
  return [...merged.values()].sort((left, right) => {
    if (left.name !== right.name) return left.name < right.name ? -1 : 1
    return (left.path ?? '') < (right.path ?? '') ? -1 : 1
  })
}

/**
 * Locate the writable owner of one skill entry path.
 * @param {string} path - the instruction file, or the entry itself.
 * @param {any[]} roots - mutation roots.
 * @param {string[]} packageRoots - package roots of every profile.
 * @returns {Promise<any | null>} owner facts.
 */
export async function ownerOf(path, roots, packageRoots = []) {
  const raw = resolve(path)
  const candidates = basename(raw).startsWith(INSTRUCTION) ? [dirname(raw), raw] : [raw]
  const describe = async (candidate) => {
    const lst = await lstat(candidate).catch(() => null)
    if (lst === null) return null
    const link = lst.isSymbolicLink()
    const info = link ? await stat(candidate).catch(() => null) : lst
    if (info === null) return null
    return { entry: candidate, kind: info.isDirectory() ? 'dir' : 'file', link }
  }
  for (const candidate of candidates) {
    for (const root of roots) {
      if (!isDirectChild(root.root, candidate)) continue
      const facts = await describe(candidate)
      if (facts === null) continue
      return { ...root, ...facts }
    }
  }
  for (const candidate of candidates) {
    for (const packageRoot of packageRoots) {
      if (!isInside(packageRoot, candidate)) continue
      const facts = await describe(candidate)
      if (facts === null) continue
      return { root: packageRoot, package: true, deletable: false, ...facts }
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
      const text = await readFile(file, 'utf8').catch(() => null)
      if (text !== null) return { file, state: suffix === DISABLED_SUFFIX ? 'disabled' : 'enabled' }
    }
    return null
  }
  for (const suffix of ['', DISABLED_SUFFIX]) {
    if (!owner.entry.endsWith(`.md${suffix}`)) continue
    const text = await readFile(owner.entry, 'utf8').catch(() => null)
    if (text !== null) return { file: owner.entry, state: suffix === DISABLED_SUFFIX ? 'disabled' : 'enabled' }
  }
  return null
}

/**
 * Disable or restore one skill entry by renaming its instruction file only.
 * @param {string} path - the instruction file or the entry.
 * @param {boolean} disable - true to disable.
 * @param {any[]} roots - mutation roots.
 * @param {string[]} packageRoots - package roots of every profile.
 * @returns {Promise<{ state: string, path: string }>} outcome.
 */
export async function toggleSkill(path, disable, roots, packageRoots = []) {
  const owner = await ownerOf(path, roots, packageRoots)
  if (owner === null) throw new Error('path is not a skill entry of a known root')
  if (owner.link) throw new Error('linked skills are read-only here')
  if (owner.writable !== true && owner.package !== true) throw new Error('this entry is read-only')
  const current = await instructionOf(owner)
  if (current === null) throw new Error('no instruction file found')
  assertPackageInstruction(owner, current.file)
  if ((current.state === 'disabled') === disable) throw new Error(disable ? 'skill is already disabled' : 'skill is already enabled')
  const destination = disable ? `${current.file}${DISABLED_SUFFIX}` : current.file.replace(new RegExp(`${DISABLED_SUFFIX}$`), '')
  const exists = await stat(destination).then(() => true, () => false)
  if (exists) throw new Error(`destination already exists: ${destination}`)
  await rename(current.file, destination)
  invalidatePackage(current.file, packageRoots)
  return { state: disable ? 'disabled' : 'enabled', path: destination }
}

/**
 * Trash directory for deleted entries.
 * @param {string} dshHome - DSH home.
 * @returns {string} absolute trash root.
 */
export function trashRoot(dshHome) {
  return join(dshHome, '.skills-atlas', 'trash')
}

/**
 * Move one user-installed entry into the trash.
 * @param {string} path - the instruction file or the entry.
 * @param {any[]} roots - mutation roots.
 * @param {string} dshHome - DSH home.
 * @returns {Promise<{ id: string, name: string }>} the trash entry.
 */
export async function trashSkill(path, roots, dshHome) {
  const owner = await ownerOf(path, roots, [])
  if (owner === null) throw new Error('path is not a skill entry of a writable root')
  if (owner.link) throw new Error('linked skills cannot be deleted here')
  if (owner.deletable !== true) throw new Error('only user-installed skills can be deleted')
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const directory = join(trashRoot(dshHome), id)
  await mkdir(directory, { recursive: true })
  const entry = join(directory, 'entry')
  await rename(owner.entry, entry)
  const name = basename(owner.entry).replace(/\.md$/, '')
  await writeFile(join(directory, 'meta.json'), JSON.stringify({
    id, name, kind: owner.kind, originPath: owner.entry, at: new Date().toISOString(),
  }, null, 2), 'utf8')
  await pruneTrash(dshHome)
  return { id, name }
}

/**
 * Keep the newest {@link TRASH_KEEP} trash entries.
 * @param {string} dshHome - DSH home.
 * @returns {Promise<void>}
 */
async function pruneTrash(dshHome) {
  const root = trashRoot(dshHome)
  const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
  const dirs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()
  const excess = dirs.slice(0, Math.max(0, dirs.length - TRASH_KEEP))
  for (const name of excess) {
    await rm(join(root, name), { recursive: true, force: true }).catch(() => {})
  }
}

/**
 * List trash entries, newest first.
 * @param {string} dshHome - DSH home.
 * @returns {Promise<any[]>} entries.
 */
export async function listTrash(dshHome) {
  const root = trashRoot(dshHome)
  const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
  const result = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const meta = await readFile(join(root, entry.name, 'meta.json'), 'utf8').catch(() => null)
    if (meta === null) continue
    try {
      result.push(JSON.parse(meta))
    } catch {
      // A corrupt record simply does not appear.
    }
  }
  return result.sort((left, right) => String(right.at).localeCompare(String(left.at)))
}

/**
 * Restore one trash entry to its recorded origin.
 * @param {string} id - trash entry id.
 * @param {string} dshHome - DSH home.
 * @param {any[]} [roots] - mutation roots the origin must belong to.
 * @returns {Promise<{ path: string }>} restored path.
 */
export async function restoreTrash(id, dshHome, roots = []) {
  if (!/^[a-z0-9-]+$/i.test(id)) throw new Error('invalid trash id')
  const directory = join(trashRoot(dshHome), id)
  const metaRaw = await readFile(join(directory, 'meta.json'), 'utf8').catch(() => null)
  if (metaRaw === null) throw new Error('trash entry not found')
  const meta = JSON.parse(metaRaw)
  const destination = String(meta.originPath)
  if (roots.length > 0 && !roots.some((root) => isDirectChild(root.root, destination))) {
    throw new Error('recorded origin is outside the skill roots')
  }
  const exists = await stat(destination).then(() => true, () => false)
  if (exists) throw new Error(`origin already occupied: ${destination}`)
  await mkdir(dirname(destination), { recursive: true })
  await rename(join(directory, 'entry'), destination)
  await rm(directory, { recursive: true, force: true })
  return { path: destination }
}

/**
 * Refuse a package path that is not an instruction file.
 * @param {any} owner - owner facts.
 * @param {string} file - the file about to change.
 * @returns {void}
 */
function assertPackageInstruction(owner, file) {
  if (owner.package !== true) return
  const name = basename(file)
  if (name !== INSTRUCTION && name !== `${INSTRUCTION}${DISABLED_SUFFIX}`) {
    throw new Error('only SKILL.md files inside a package can be changed')
  }
}

/**
 * Restore every trash entry that can go back to its origin.
 * @param {string} dshHome - DSH home.
 * @param {any[]} [roots] - mutation roots the origins must belong to.
 * @returns {Promise<Array<{ id: string, name: string, ok: boolean, path?: string, message?: string }>>} outcomes.
 */
export async function restoreAllTrash(dshHome, roots = []) {
  const entries = await listTrash(dshHome)
  const results = []
  for (const entry of entries) {
    try {
      const restored = await restoreTrash(String(entry.id), dshHome, roots)
      results.push({ id: String(entry.id), name: String(entry.name), ok: true, path: restored.path })
    } catch (error) {
      results.push({ id: String(entry.id), name: String(entry.name), ok: false, message: messageOf(error) })
    }
  }
  return results
}

/**
 * Delete every trash entry for good.
 * @param {string} dshHome - DSH home.
 * @returns {Promise<{ removed: number }>} how many entries were dropped.
 */
export async function emptyTrash(dshHome) {
  const root = trashRoot(dshHome)
  const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
  let removed = 0
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    await rm(join(root, entry.name), { recursive: true, force: true }).catch(() => {})
    removed += 1
  }
  return { removed }
}

/**
 * Write one instruction file after validating it.
 * @param {string} file - instruction file path.
 * @param {string} content - proposed content.
 * @param {any[]} roots - mutation roots.
 * @param {string[]} packageRoots - package roots of every profile.
 * @returns {Promise<{ path: string }>} written path.
 */
export async function writeSkillContent(file, content, roots, packageRoots = []) {
  validateSkillContent(content)
  const owner = await ownerOf(file, roots, packageRoots)
  if (owner === null) throw new Error('path is not a skill entry of a known root')
  if (owner.link) throw new Error('linked skills are read-only here')
  if (owner.writable !== true && owner.package !== true) throw new Error('this entry is read-only')
  const current = await instructionOf(owner)
  if (current === null) throw new Error('no instruction file found')
  if (!samePath(current.file, file)) throw new Error('edit the instruction file this entry exposes')
  assertPackageInstruction(owner, file)
  const temp = `${file}.tmp-${process.pid}-${Date.now()}`
  await writeFile(temp, content, 'utf8')
  await rename(temp, file)
  invalidatePackage(file, packageRoots)
  return { path: file }
}

/**
 * Read one instruction file, refusing paths outside the known roots.
 * @param {string} file - requested file.
 * @param {string[]} allowedRoots - readable roots.
 * @returns {Promise<{ content: string, path: string } | null>} facts, or null when unreadable.
 */
export async function readSkillAt(file, allowedRoots) {
  const target = resolve(file)
  const info = await stat(target).catch(() => null)
  if (info === null || !info.isFile() || info.size > MAX_INSTRUCTION_BYTES) return null
  const allowed = allowedRoots.some((root) => isInside(root, target))
  if (!allowed) throw new Error('path is outside the skill roots')
  const content = await readFile(target, 'utf8').catch(() => null)
  return content === null ? null : { content, path: target }
}

/**
 * Apply one action to one entry; the single-item routes and the batch route
 * share this so their rules cannot drift.
 * @param {'disable' | 'enable' | 'delete'} action - the action.
 * @param {string} path - the requested entry.
 * @param {{ roots: any[], packageRoots?: string[], dshHome: string }} options - ownership facts.
 * @returns {Promise<{ ok: true, state?: string, id?: string }>} the outcome.
 */
export async function applyAction(action, path, options) {
  if (action === 'delete') {
    const trashed = await trashSkill(path, options.roots, options.dshHome)
    return { ok: true, id: trashed.id }
  }
  const outcome = await toggleSkill(path, action === 'disable', options.roots, options.packageRoots ?? [])
  return { ok: true, state: outcome.state }
}

/**
 * Apply one action to several entries, reporting each outcome.
 * @param {string[]} paths - requested entries.
 * @param {'disable' | 'enable' | 'delete'} action - the action.
 * @param {{ roots: any[], packageRoots?: string[], dshHome: string }} options - ownership facts.
 * @returns {Promise<Array<{ path: string, ok: boolean, state?: string, id?: string, message?: string }>>} outcomes.
 */
export async function batchSkills(paths, action, options) {
  const results = []
  for (const path of paths.slice(0, 200)) {
    if (typeof path !== 'string' || path === '') {
      results.push({ path: String(path), ok: false, message: 'invalid path' })
      continue
    }
    try {
      results.push({ path, ...(await applyAction(action, path, options)) })
    } catch (error) {
      results.push({ path, ok: false, message: messageOf(error) })
    }
  }
  return results
}

/**
 * Ask the platform file manager to reveal one entry.
 * @param {string} file - the entry or instruction file.
 * @param {string[]} allowedRoots - roots the entry must belong to.
 * @returns {Promise<{ path: string }>} the revealed path.
 */
export async function revealPath(file, allowedRoots) {
  const target = resolve(file)
  const info = await stat(target).catch(() => null)
  if (info === null) throw new Error('path does not exist')
  if (!allowedRoots.some((root) => isInside(root, target))) {
    throw new Error('path is outside the skill roots')
  }
  const { spawn } = await import('node:child_process')
  const [command, args] = process.platform === 'win32'
    ? ['explorer', [`/select,${target}`]]
    : process.platform === 'darwin'
      ? ['open', ['-R', target]]
      : ['xdg-open', [info.isDirectory() ? target : dirname(target)]]
  const child = spawn(command, args, { detached: true, stdio: 'ignore' })
  child.on('error', () => {})
  child.unref()
  return { path: target }
}

/**
 * Reject a mutation request that did not come from this loopback page.
 * @param {Request} request - the request.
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
 * Read the registry catalog through `snapshot`, falling back to `list`.
 * @param {any} skills - the mounted skill registry.
 * @param {any} options - lookup options.
 * @returns {Promise<{ skills: any[], complete: boolean }>} summaries.
 */
async function catalogOf(skills, options) {
  if (typeof skills.snapshot === 'function') {
    const snapshot = await skills.snapshot(options)
    return {
      skills: snapshot !== null && typeof snapshot === 'object' && Array.isArray(snapshot.skills) ? snapshot.skills : [],
      complete: snapshot !== null && typeof snapshot === 'object' ? snapshot.complete !== false : false,
    }
  }
  const list = await skills.list(options)
  return { skills: Array.isArray(list) ? list : [], complete: true }
}

/**
 * Project one registry summary into a read-only row.
 * @param {any} summary - registry summary.
 * @param {string | null} workspace - owning workspace.
 * @param {string} profile - profile name.
 * @returns {any} the row.
 */
function registryRow(summary, workspace, profile) {
  const source = typeof summary.source === 'string' ? summary.source : 'custom'
  return {
    name: summary.name,
    description: typeof summary.description === 'string' ? summary.description : '',
    whenToUse: typeof summary.whenToUse === 'string' && summary.whenToUse !== '' ? summary.whenToUse : null,
    path: typeof summary.path === 'string' && summary.path !== '' ? summary.path : null,
    entry: null,
    kind: 'file',
    state: 'enabled',
    source,
    category: categoryOf(source),
    profile,
    workspace,
    writable: false,
    deletable: false,
    editable: false,
    link: false,
    origin: 'registry',
    issues: [],
  }
}

/**
 * Mount the Skills Atlas routes.
 * @param {any} ctx - the plugin context.
 * @returns {void}
 */
export function apply(ctx) {
  ctx.inject(['webServer', 'skills'], (scoped) => {
    let hostCtx

    scoped.inject(['workspaceRegistry', 'workingDirectory'], (inner) => {
      hostCtx = inner
      return () => {
        if (hostCtx === inner) hostCtx = undefined
      }
    })

    /** Workspace roots: the default working directory first, then registered workspaces. */
    const workspaceRoots = () => {
      const inner = hostCtx
      if (inner === undefined) return []
      const found = []
      try {
        const directory = inner.workingDirectory !== undefined ? inner.workingDirectory.defaultDirectory : undefined
        if (typeof directory === 'string' && directory !== '') found.push(directory)
      } catch {
        // A missing default directory contributes no root.
      }
      try {
        const registry = inner.workspaceRegistry
        if (registry !== undefined && typeof registry.list === 'function') {
          for (const workspace of registry.list()) {
            if (workspace !== null && typeof workspace === 'object' && typeof workspace.path === 'string' && workspace.path !== '') {
              found.push(workspace.path)
            }
          }
        }
      } catch {
        // Registered workspaces are optional enrichment.
      }
      return [...new Set(found)]
    }

    const profileDirs = async () => {
      const base = join(homes().dshHome, 'profiles')
      const entries = await readdir(base, { withFileTypes: true }).catch(() => [])
      return entries.filter((entry) => entry.isDirectory()).map((entry) => ({ name: entry.name, dir: join(base, entry.name) }))
    }

    const rootsNow = () => mutationRoots({ ...homes(), workspaces: workspaceRoots() })

    const packageRootsNow = async () => {
      const found = []
      for (const profile of await profileDirs()) {
        for (const root of await packageRootsOf(profile.dir)) found.push(root)
      }
      return found
    }

    const currentProfile = () => process.env.DSH_PROFILE ?? 'desktop'

    const registryRows = async (signal) => {
      const rows = []
      let complete = true
      const global = await catalogOf(scoped.skills, signal === undefined ? {} : { signal })
      complete = complete && global.complete
      for (const summary of global.skills) {
        if (summary === null || typeof summary !== 'object') continue
        if (typeof summary.source === 'string' && WORKSPACE_SOURCES.has(summary.source)) continue
        rows.push(registryRow(summary, null, currentProfile()))
      }
      for (const root of workspaceRoots()) {
        try {
          const snapshot = await catalogOf(scoped.skills, { cwd: root, signal })
          complete = complete && snapshot.complete
          for (const summary of snapshot.skills) {
            if (summary === null || typeof summary !== 'object') continue
            if (typeof summary.source !== 'string' || !WORKSPACE_SOURCES.has(summary.source)) continue
            rows.push(registryRow(summary, root, currentProfile()))
          }
        } catch (error) {
          if (signal !== undefined && signal.aborted === true) throw error
          complete = false
          ctx.logger?.warn?.(`skills-atlas: workspace "${root}" was not listed: ${messageOf(error)}`)
        }
      }
      return { rows, complete }
    }

    const listHandler = async (request) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json(405, { error: 'method-not-allowed' })
      let registry
      try {
        registry = await registryRows(request.signal)
      } catch (error) {
        return json(500, { error: 'skill-list-failed', message: messageOf(error) })
      }
      const profiles = await profileDirs()
      let rows
      try {
        rows = await inventory({
          registryRows: registry.rows,
          roots: rootsNow(),
          profiles,
        })
      } catch (error) {
        return json(500, { error: 'skill-scan-failed', message: messageOf(error) })
      }
      const counts = {}
      for (const row of rows) counts[row.profile ?? 'shared'] = (counts[row.profile ?? 'shared'] ?? 0) + 1
      return json(200, {
        skills: rows,
        complete: registry.complete,
        profiles: Object.entries(counts).map(([name, count]) => ({ name, count })),
      })
    }

    const readHandler = async (request) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json(405, { error: 'method-not-allowed' })
      const url = new URL(request.url)
      const path = url.searchParams.get('path')
      const name = url.searchParams.get('name')
      const roots = rootsNow()
      const packageRoots = await packageRootsNow()
      const allowed = [...roots.map((root) => root.root), ...packageRoots]
      if (path !== null && path !== '') {
        // Inside a package only its instruction files are page content; the rest
        // of the package stays private to this page.
        const inPackage = packageRoots.some((root) => isInside(root, path))
        const inRoot = roots.some((root) => isInside(root.root, path))
        if (inPackage && !inRoot) {
          const file = basename(path)
          if (file !== INSTRUCTION && file !== `${INSTRUCTION}${DISABLED_SUFFIX}`) {
            return json(403, { error: 'path-not-allowed', message: 'not a SKILL.md inside the package' })
          }
        }
        let read
        try {
          read = await readSkillAt(path, allowed)
        } catch (error) {
          return json(403, { error: 'path-not-allowed', message: messageOf(error) })
        }
        if (read !== null) {
          const parsed = frontmatterOf(read.content)
          return json(200, {
            name: parsed?.data.name ?? name ?? basename(dirname(read.path)),
            description: parsed?.data.description ?? '',
            whenToUse: parsed?.data.whenToUse ?? null,
            path: read.path,
            content: read.content,
          })
        }
        if (name === null || name === '') return json(404, { error: 'skill-not-found' })
      }
      if (name === null || name === '') return json(400, { error: 'missing-name' })
      const cwd = url.searchParams.get('cwd')
      let definition
      try {
        definition = await scoped.skills.get(name, cwd === null ? { signal: request.signal } : { cwd, signal: request.signal })
      } catch (error) {
        return json(500, { error: 'skill-read-failed', message: messageOf(error) })
      }
      if (definition === null || definition === undefined) return json(404, { error: 'skill-not-found' })
      return json(200, {
        name: definition.name,
        description: definition.description ?? '',
        whenToUse: definition.whenToUse ?? null,
        path: typeof definition.path === 'string' ? definition.path : null,
        content: typeof definition.content === 'string' ? definition.content : '',
      })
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
      if (body === null || typeof body.path !== 'string' || body.path === '') return json(400, { error: 'missing-path' })
      try {
        const outcome = await applyAction(body.disable === true ? 'disable' : 'enable', body.path, {
          roots: rootsNow(),
          packageRoots: await packageRootsNow(),
          dshHome: homes().dshHome,
        })
        return json(200, outcome)
      } catch (error) {
        return json(400, { error: 'toggle-failed', message: messageOf(error) })
      }
    }

    const deleteHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      if (body === null || typeof body.path !== 'string' || body.path === '') return json(400, { error: 'missing-path' })
      try {
        const outcome = await applyAction('delete', body.path, { roots: rootsNow(), dshHome: homes().dshHome })
        return json(200, { id: outcome.id, name: basename(String(body.path)).replace(/\.md$/, '') })
      } catch (error) {
        return json(400, { error: 'delete-failed', message: messageOf(error) })
      }
    }

    const restoreHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      if (body !== null && body.all === true) {
        const results = await restoreAllTrash(homes().dshHome, rootsNow())
        return json(200, { results })
      }
      if (body === null || typeof body.id !== 'string' || body.id === '') return json(400, { error: 'missing-id' })
      try {
        return json(200, await restoreTrash(body.id, homes().dshHome, rootsNow()))
      } catch (error) {
        return json(400, { error: 'restore-failed', message: messageOf(error) })
      }
    }

    const emptyTrashHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      return json(200, await emptyTrash(homes().dshHome))
    }

    const trashHandler = async (request) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json(405, { error: 'method-not-allowed' })
      return json(200, { trash: await listTrash(homes().dshHome) })
    }

    const writeHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      if (body === null || typeof body.path !== 'string' || typeof body.content !== 'string') {
        return json(400, { error: 'missing-content' })
      }
      if (body.content.length > MAX_INSTRUCTION_BYTES) return json(413, { error: 'content-too-large' })
      try {
        return json(200, await writeSkillContent(body.path, body.content, rootsNow(), await packageRootsNow()))
      } catch (error) {
        return json(400, { error: 'write-failed', message: messageOf(error) })
      }
    }

    const batchHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      const action = body !== null && typeof body === 'object' ? body.action : undefined
      if (action !== 'disable' && action !== 'enable' && action !== 'delete') return json(400, { error: 'invalid-action' })
      const paths = body !== null && typeof body === 'object' && Array.isArray(body.paths)
        ? body.paths.filter((path) => typeof path === 'string' && path !== '')
        : []
      if (paths.length === 0) return json(400, { error: 'missing-paths' })
      const results = await batchSkills(paths, action, {
        roots: rootsNow(),
        packageRoots: await packageRootsNow(),
        dshHome: homes().dshHome,
      })
      return json(200, { results })
    }

    const revealHandler = async (request) => {
      const refusal = guard(request)
      if (refusal !== null) return json(refusal === 'method-not-allowed' ? 405 : 403, { error: refusal })
      const body = await bodyOf(request)
      if (body === null || typeof body.path !== 'string' || body.path === '') return json(400, { error: 'missing-path' })
      const allowed = [...rootsNow().map((root) => root.root), ...(await packageRootsNow())]
      try {
        return json(200, await revealPath(body.path, allowed))
      } catch (error) {
        return json(400, { error: 'reveal-failed', message: messageOf(error) })
      }
    }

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

    /**
     * Build the Web-Request-shaped object the write handlers read from a Node request.
     * @param {any} req - the IncomingMessage.
     * @param {string} bodyText - the collected body.
     * @returns {any} a request-like object.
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

    /**
     * Mount one write route as a full handler.
     *
     * Resource routes answer GET and HEAD only, so a POST registered as a
     * resource is refused with 405 before the handler runs; write routes
     * therefore own the Node request and response.
     * @param {string} path - exact route path.
     * @param {(request: any) => Promise<Response>} handle - the write handler.
     * @returns {void}
     */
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
    mount(`${ROUTE_ROOT}/skill`, readHandler)
    mount(`${ROUTE_ROOT}/trash`, trashHandler)
    mountWrite(`${ROUTE_ROOT}/toggle`, toggleHandler)
    mountWrite(`${ROUTE_ROOT}/delete`, deleteHandler)
    mountWrite(`${ROUTE_ROOT}/restore`, restoreHandler)
    mountWrite(`${ROUTE_ROOT}/content`, writeHandler)
    mountWrite(`${ROUTE_ROOT}/batch`, batchHandler)
    mountWrite(`${ROUTE_ROOT}/reveal`, revealHandler)
    mountWrite(`${ROUTE_ROOT}/trash-empty`, emptyTrashHandler)
  })
}

