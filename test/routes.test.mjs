import assert from 'node:assert/strict'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'

const TMP = join(import.meta.dirname, '.tmp-routes')
const DSH = join(TMP, 'dsh')
const AGENTS = join(TMP, 'agents')
const WORKSPACE = join(TMP, 'workspace')

process.env.DSH_HOME = DSH
process.env.DSH_AGENTS_HOME = AGENTS

const { apply, ROUTE_ROOT, WRITE_HEADER } = await import('../index.js')

/** Collect the routes one apply() registers. */
function mountPlugin(overrides = {}) {
  const routes = new Map()
  const workingDirectory = overrides.workingDirectory ?? { defaultDirectory: WORKSPACE }
  const workspaceRegistry = overrides.workspaceRegistry ?? { list: () => [] }
  const scope = {
    workingDirectory,
    workspaceRegistry,
    webServer: {
      register(route) {
        routes.set(route.path, route)
        return () => {}
      },
    },
    get(name) {
      if (name === 'workingDirectory') return workingDirectory
      if (name === 'workspaceRegistry') return workspaceRegistry
      return undefined
    },
    effect(fn) {
      const disposer = fn()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    inject(names, callback) {
      return callback(scope)
    },
  }
  apply({ logger: { warn() {} }, inject(names, callback) { return callback(scope) } })
  return routes
}

/** Call one route, whether it is a Web Resource or a Node write handler. */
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

async function makeDirSkill(root, name) {
  const dir = join(root, name)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: demo\n---\n`, 'utf8')
  return dir
}

const list = async (routes) => {
  const route = routes.get(`${ROUTE_ROOT}/skills`)
  assert.ok(route?.resource, 'the skills list is a resource route')
  const response = await route.resource(new Request('http://127.0.0.1:1/skills-atlas/skills'))
  return { status: response.status, body: await response.json() }
}

test.beforeEach(async () => {
  await rm(TMP, { recursive: true, force: true })
  await mkdir(join(DSH, 'skills'), { recursive: true })
  await mkdir(join(AGENTS, 'skills'), { recursive: true })
  await mkdir(join(WORKSPACE, '.dsh', 'skills'), { recursive: true })
  await makeDirSkill(join(DSH, 'skills'), 'demo-skill')
})

test.after(async () => {
  await rm(TMP, { recursive: true, force: true })
})

test('only the three management routes are mounted', () => {
  const routes = mountPlugin()
  assert.deepEqual([...routes.keys()].sort(), [
    `${ROUTE_ROOT}/delete`,
    `${ROUTE_ROOT}/skills`,
    `${ROUTE_ROOT}/toggle`,
  ].sort())
})

test('lists user and workspace skills with their scope and state', async () => {
  await makeDirSkill(join(WORKSPACE, '.dsh', 'skills'), 'workspace-skill')
  const routes = mountPlugin()
  const { status, body } = await list(routes)
  assert.equal(status, 200)
  assert.equal(body.profiles, undefined)
  const demo = body.skills.find((row) => row.name === 'demo-skill')
  assert.equal(demo.scope, 'user')
  assert.equal(demo.state, 'enabled')
  assert.equal(demo.writable, true)
  assert.equal(demo.deletable, true)
  const workspace = body.skills.find((row) => row.name === 'workspace-skill')
  assert.equal(workspace.scope, 'workspace')
  assert.equal(workspace.workspace, WORKSPACE)
  assert.equal(workspace.writable, true)
  assert.equal(workspace.deletable, false)
})

test('mutations require the write header, JSON and a loopback host', async () => {
  const routes = mountPlugin()
  const headerless = await call(routes, `${ROUTE_ROOT}/toggle`, { method: 'POST', body: '{"path":"x"}' })
  assert.equal(headerless.status, 403)

  const wrongOrigin = await call(routes, `${ROUTE_ROOT}/toggle`, {
    ...writeInit({ path: 'x' }),
    headers: { 'content-type': 'application/json', [WRITE_HEADER]: '1', origin: 'https://evil.example' },
  })
  assert.equal(wrongOrigin.status, 403)

  const getAttempt = await call(routes, `${ROUTE_ROOT}/toggle`)
  assert.equal(getAttempt.status, 405)

  const missing = await call(routes, `${ROUTE_ROOT}/delete`, writeInit({}))
  assert.equal(missing.status, 400)
  assert.equal(missing.body.error, 'bad-request')
})

test('toggle and delete work end to end', async () => {
  const routes = mountPlugin()
  const dir = join(DSH, 'skills', 'demo-skill')
  const instruction = join(dir, 'SKILL.md')

  const disabled = await call(routes, `${ROUTE_ROOT}/toggle`, writeInit({ path: instruction, disable: true }))
  assert.equal(disabled.status, 200)
  assert.equal(disabled.body.state, 'disabled')
  await assert.rejects(() => readFile(instruction, 'utf8'))

  const listed = await list(routes)
  assert.equal(listed.body.skills.find((row) => row.name === 'demo-skill').state, 'disabled')

  const enabled = await call(routes, `${ROUTE_ROOT}/toggle`, writeInit({ path: join(dir, 'SKILL.md.disabled'), disable: false }))
  assert.equal(enabled.status, 200)
  assert.equal(enabled.body.state, 'enabled')
  assert.ok(await readFile(instruction, 'utf8'))

  const deleted = await call(routes, `${ROUTE_ROOT}/delete`, writeInit({ path: instruction }))
  assert.equal(deleted.status, 200)
  await assert.rejects(() => readFile(instruction, 'utf8'))
  assert.deepEqual((await list(routes)).body.skills, [])
})

test('a workspace skill cannot be deleted through the route', async () => {
  const routes = mountPlugin()
  const dir = await makeDirSkill(join(WORKSPACE, '.dsh', 'skills'), 'repo-owned')
  const response = await call(routes, `${ROUTE_ROOT}/delete`, writeInit({ path: join(dir, 'SKILL.md') }))
  assert.equal(response.status, 400)
  assert.equal(response.body.error, 'delete-failed')
  assert.match(response.body.message, /only user-installed/)
  assert.ok(await readFile(join(dir, 'SKILL.md'), 'utf8'))
})

test('lists workspace skills from DSH 0.4 default-environment directories', async () => {
  const environmentRoot = join(TMP, 'environment-workspace')
  const extraRoot = join(TMP, 'environment-extra')
  await makeDirSkill(join(environmentRoot, '.dsh', 'skills'), 'environment-skill')
  await makeDirSkill(join(extraRoot, '.agents', 'skills'), 'extra-environment-skill')
  const workspaceRegistry = {
    list: () => [{ defaultEnvironmentId: 'env-1' }],
    environments: {
      get(id) {
        if (id !== 'env-1') return undefined
        return { resources: [{ kind: 'dir', path: environmentRoot }, { kind: 'dir', path: extraRoot }] }
      },
    },
  }
  const routes = mountPlugin({ workspaceRegistry })
  const { status, body } = await list(routes)
  assert.equal(status, 200)
  const environmentRow = body.skills.find((row) => row.name === 'environment-skill')
  assert.equal(environmentRow.scope, 'workspace')
  assert.equal(environmentRow.workspace, environmentRoot)
  assert.equal(environmentRow.writable, true)
  assert.equal(environmentRow.deletable, false)
  const extraRow = body.skills.find((row) => row.name === 'extra-environment-skill')
  assert.equal(extraRow.workspace, extraRoot)
})
