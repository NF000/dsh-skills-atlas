import assert from 'node:assert/strict'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'

const TMP = join(import.meta.dirname, '.tmp-routes')
const DSH = join(TMP, 'dsh')
const AGENTS = join(TMP, 'agents')

process.env.DSH_HOME = DSH
process.env.DSH_AGENTS_HOME = AGENTS
process.env.DSH_PROFILE = 'desktop'

const { apply, WRITE_HEADER } = await import('../index.js')

/** Collect the routes one apply() registers. */
function mountPlugin() {
  const routes = new Map()
  const scope = {
    logger: { warn() {} },
    webServer: {
      register(route) {
        routes.set(route.path, route)
        return () => {}
      },
    },
    skills: {
      async snapshot() {
        return { complete: true, skills: [{ name: 'bundled-doc', description: 'bundled', source: 'bundled', path: 'C:/nope/SKILL.md' }] }
      },
      async get(name) {
        return name === 'bundled-doc' ? { name, description: 'bundled', content: '---\nname: bundled-doc\ndescription: b\n---\n' } : undefined
      },
    },
    workspaceRegistry: { list: () => [] },
    workingDirectory: { defaultDirectory: join(TMP, 'workspace') },
    effect(fn) {
      const disposer = fn()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    inject(names, callback) {
      return callback(scope)
    },
  }
  apply({ logger: scope.logger, inject(names, callback) { return callback(scope) } })
  return routes
}

const call = async (routes, requestPath, init = {}) => {
  const [pathname, search] = requestPath.split('?')
  const route = routes.get(pathname)
  assert.ok(route, `route ${pathname} is mounted`)
  if (route.resource !== undefined) {
    const response = await route.resource(new Request(`http://127.0.0.1:1${requestPath}`, init))
    return { status: response.status, body: await response.json() }
  }
  const { Readable } = await import('node:stream')
  const body = init.body === undefined ? '' : String(init.body)
  const req = Readable.from(body === '' ? [] : [Buffer.from(body)])
  Object.assign(req, {
    method: init.method ?? 'GET',
    url: pathname + (search === undefined ? '' : `?${search}`),
    headers: { host: '127.0.0.1:1', ...(init.headers ?? {}) },
  })
  const captured = { status: 0, text: '' }
  const res = {
    writeHead(status) {
      captured.status = status
    },
    end(text) {
      captured.text = text ?? ''
    },
  }
  await route.handler(req, res)
  return { status: captured.status, body: captured.text === '' ? null : JSON.parse(captured.text) }
}

const writeInit = (body) => ({
  method: 'POST',
  headers: { 'content-type': 'application/json', [WRITE_HEADER]: '1' },
  body: JSON.stringify(body),
})

test.beforeEach(async () => {
  await rm(TMP, { recursive: true, force: true })
  const dir = join(DSH, 'skills', 'demo-skill')
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'SKILL.md'), '---\nname: demo-skill\ndescription: demo\n---\n\nbody\n', 'utf8')
})

test.after(async () => {
  await rm(TMP, { recursive: true, force: true })
})

test('lists registry and filesystem skills with ownership flags', async () => {
  const routes = mountPlugin()
  const { status, body } = await call(routes, '/skills-atlas/skills')
  assert.equal(status, 200)
  const demo = body.skills.find((row) => row.name === 'demo-skill')
  assert.equal(demo.writable, true)
  assert.equal(demo.deletable, true)
  assert.equal(demo.state, 'enabled')
  const bundled = body.skills.find((row) => row.name === 'bundled-doc')
  assert.equal(bundled.writable, false)
  assert.equal(bundled.deletable, false)
})

test('mutations require the write header, JSON and a loopback host', async () => {
  const routes = mountPlugin()
  const headerless = await call(routes, '/skills-atlas/toggle', { method: 'POST', body: '{"path":"x"}' })
  assert.equal(headerless.status, 403)

  const wrongOrigin = await call(routes, '/skills-atlas/toggle', {
    ...writeInit({ path: 'x' }),
    headers: { 'content-type': 'application/json', [WRITE_HEADER]: '1', origin: 'https://evil.example' },
  })
  assert.equal(wrongOrigin.status, 403)

  const getAttempt = await call(routes, '/skills-atlas/toggle')
  assert.equal(getAttempt.status, 405)
})

test('toggle, read, edit, delete and restore work end to end', async () => {
  const routes = mountPlugin()
  const dir = join(DSH, 'skills', 'demo-skill')
  const file = join(dir, 'SKILL.md')

  const toggled = await call(routes, '/skills-atlas/toggle', writeInit({ path: file, disable: true }))
  assert.equal(toggled.status, 200)
  assert.equal(toggled.body.state, 'disabled')
  assert.ok(await readFile(join(dir, 'SKILL.md.disabled'), 'utf8'))

  const listed = await call(routes, '/skills-atlas/skills')
  assert.equal(listed.body.skills.find((row) => row.name === 'demo-skill').state, 'disabled')

  const read = await call(routes, '/skills-atlas/skill?path=' + encodeURIComponent(file))
  assert.equal(read.status, 404)
  const readDisabled = await call(routes, '/skills-atlas/skill?path=' + encodeURIComponent(join(dir, 'SKILL.md.disabled')))
  assert.equal(readDisabled.status, 200)
  assert.match(readDisabled.body.content, /name: demo-skill/)

  const edited = await call(routes, '/skills-atlas/content', writeInit({
    path: join(dir, 'SKILL.md.disabled'),
    content: '---\nname: demo-skill\ndescription: edited while disabled\n---\n',
  }))
  assert.equal(edited.status, 200)

  const rejected = await call(routes, '/skills-atlas/content', writeInit({
    path: join(dir, 'SKILL.md.disabled'),
    content: '---\nname: Demo Bad\ndescription: x\n---\n',
  }))
  assert.equal(rejected.status, 400)
  assert.match(rejected.body.message, /kebab-case/)

  await call(routes, '/skills-atlas/toggle', writeInit({ path: join(dir, 'SKILL.md.disabled'), disable: false }))
  assert.match(await readFile(file, 'utf8'), /edited while disabled/)

  const deleted = await call(routes, '/skills-atlas/delete', writeInit({ path: file }))
  assert.equal(deleted.status, 200)
  assert.match(deleted.body.id, /^[a-z0-9-]+$/i)

  const trash = await call(routes, '/skills-atlas/trash')
  assert.deepEqual(trash.body.trash.map((entry) => entry.name), ['demo-skill'])

  const restored = await call(routes, '/skills-atlas/restore', writeInit({ id: deleted.body.id }))
  assert.equal(restored.status, 200)
  assert.match(await readFile(file, 'utf8'), /edited while disabled/)
})

test('batch applies the action and reports per-path failures', async () => {
  const routes = mountPlugin()
  const dir = join(DSH, 'skills', 'demo-skill')
  const missing = join(DSH, 'skills', 'ghost')
  const response = await call(routes, '/skills-atlas/batch', writeInit({
    action: 'disable',
    paths: [join(dir, 'SKILL.md'), missing],
  }))
  assert.equal(response.status, 200)
  assert.equal(response.body.results.filter((entry) => entry.ok).length, 1)
  assert.equal(response.body.results.find((entry) => entry.path === missing).ok, false)

  const invalid = await call(routes, '/skills-atlas/batch', writeInit({ action: 'explode', paths: [dir] }))
  assert.equal(invalid.status, 400)
})

test('reveal refuses paths outside the skill roots', async () => {
  const routes = mountPlugin()
  const outside = join(TMP, 'outside.txt')
  await writeFile(outside, 'secret', 'utf8')
  const response = await call(routes, '/skills-atlas/reveal', writeInit({ path: outside }))
  assert.equal(response.status, 400)
  assert.match(response.body.message, /outside/)
})

test('reads outside the roots are refused', async () => {
  const routes = mountPlugin()
  const outside = join(TMP, 'outside.txt')
  await writeFile(outside, 'secret', 'utf8')
  const { status } = await call(routes, '/skills-atlas/skill?path=' + encodeURIComponent(outside))
  assert.equal(status, 403)
})

test('delete refuses workspace entries', async () => {
  const routes = mountPlugin()
  const workspaceSkill = join(TMP, 'workspace', '.dsh', 'skills', 'repo-owned')
  await mkdir(workspaceSkill, { recursive: true })
  await writeFile(join(workspaceSkill, 'SKILL.md'), '---\nname: repo-owned\ndescription: r\n---\n', 'utf8')
  const response = await call(routes, '/skills-atlas/delete', writeInit({ path: join(workspaceSkill, 'SKILL.md') }))
  assert.equal(response.status, 400)
  assert.match(response.body.message, /user-installed/)
})
