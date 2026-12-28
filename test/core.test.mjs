import assert from 'node:assert/strict'
import { mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'
import {
  deleteSkill,
  frontmatterOf,
  instructionOf,
  inventory,
  mutationRoots,
  ownerOf,
  toggleSkill,
  workspaceDirectories,
} from '../index.js'

const TMP = join(import.meta.dirname, '.tmp')
const DSH = join(TMP, 'dsh')
const AGENTS = join(TMP, 'agents')
const WORKSPACE = join(TMP, 'workspace')

/** Write one enabled directory skill. */
async function makeDirSkill(root, name, description = 'demo') {
  const dir = join(root, name)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: ${description}\n---\n\nbody\n`, 'utf8')
  return dir
}

/** Write one enabled flat-file skill. */
async function makeFlatSkill(root, name, description = 'flat') {
  const file = join(root, `${name}.md`)
  await writeFile(file, `---\nname: ${name}\ndescription: ${description}\n---\n`, 'utf8')
  return file
}

test.beforeEach(async () => {
  await rm(TMP, { recursive: true, force: true })
  await mkdir(join(DSH, 'skills'), { recursive: true })
  await mkdir(join(AGENTS, 'skills'), { recursive: true })
  await mkdir(join(WORKSPACE, '.dsh', 'skills'), { recursive: true })
})

test.after(async () => {
  await rm(TMP, { recursive: true, force: true })
})

const roots = () => mutationRoots({ dshHome: DSH, agentsHome: AGENTS, workspaces: [WORKSPACE] })

test('frontmatter parsing keeps quoted values and rejects junk', () => {
  const parsed = frontmatterOf('---\nname: demo\ndescription: "hello: world"\nuser-invocable: false\n---\nbody')
  assert.equal(parsed.data.name, 'demo')
  assert.equal(parsed.data.description, 'hello: world')
  assert.equal(parsed.data['user-invocable'], 'false')
  assert.equal(frontmatterOf('no frontmatter'), null)
})

test('frontmatter parsing unfolds block descriptions', () => {
  const literal = frontmatterOf('---\nname: demo\ndescription: |\n  First line.\n  Second line.\n---\nbody')
  assert.equal(literal.data.description, 'First line.\nSecond line.')
  const folded = frontmatterOf('---\nname: demo\ndescription: >-\n  First line.\n  Second line.\n---\nbody')
  assert.equal(folded.data.description, 'First line. Second line.')
})

test('inventory lists user, workspace, flat-file and disabled skills', async () => {
  await makeDirSkill(join(DSH, 'skills'), 'alpha')
  await makeFlatSkill(join(AGENTS, 'skills'), 'beta')
  await makeDirSkill(join(WORKSPACE, '.dsh', 'skills'), 'gamma')
  const disabled = await makeDirSkill(join(DSH, 'skills'), 'delta')
  await writeFile(join(disabled, 'SKILL.md.disabled'), await readFile(join(disabled, 'SKILL.md'), 'utf8'), 'utf8')
  await rm(join(disabled, 'SKILL.md'))
  await mkdir(join(DSH, 'skills', 'not-a-skill'), { recursive: true })

  const rows = await inventory(roots())
  assert.deepEqual(rows.map((row) => row.name), ['alpha', 'beta', 'delta', 'gamma'])

  const alpha = rows.find((row) => row.name === 'alpha')
  assert.equal(alpha.scope, 'user')
  assert.equal(alpha.deletable, true)
  assert.equal(alpha.writable, true)
  assert.equal(alpha.state, 'enabled')
  assert.equal(alpha.workspace, null)
  assert.match(alpha.path, /SKILL\.md$/)

  const beta = rows.find((row) => row.name === 'beta')
  assert.equal(beta.kind, 'file')
  assert.equal(beta.state, 'enabled')
  assert.match(beta.path, /beta\.md$/)

  const delta = rows.find((row) => row.name === 'delta')
  assert.equal(delta.state, 'disabled')
  assert.match(delta.path, /SKILL\.md\.disabled$/)

  const gamma = rows.find((row) => row.name === 'gamma')
  assert.equal(gamma.scope, 'workspace')
  assert.equal(gamma.workspace, WORKSPACE)
  assert.equal(gamma.writable, true)
  assert.equal(gamma.deletable, false)
})

test('toggleSkill renames directory and flat-file instructions in both directions', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'alpha')
  const flat = await makeFlatSkill(join(DSH, 'skills'), 'beta')

  await toggleSkill(dir, true, roots())
  assert.ok(await readFile(join(dir, 'SKILL.md.disabled'), 'utf8'))
  await assert.rejects(() => readFile(join(dir, 'SKILL.md'), 'utf8'))
  assert.equal((await inventory(roots())).find((row) => row.name === 'alpha').state, 'disabled')

  await toggleSkill(join(dir, 'SKILL.md.disabled'), false, roots())
  assert.ok(await readFile(join(dir, 'SKILL.md'), 'utf8'))

  await toggleSkill(flat, true, roots())
  assert.ok(await readFile(`${flat}.disabled`, 'utf8'))
  await toggleSkill(`${flat}.disabled`, false, roots())
  assert.ok(await readFile(flat, 'utf8'))
})

test('workspace skills can be toggled but not deleted', async () => {
  const dir = await makeDirSkill(join(WORKSPACE, '.dsh', 'skills'), 'repo-owned')
  await toggleSkill(dir, true, roots())
  assert.equal((await inventory(roots())).find((row) => row.name === 'repo-owned').state, 'disabled')
  await assert.rejects(() => deleteSkill(dir, roots()), /only user-installed/)
})

test('ownerOf and instructionOf resolve both entry kinds', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'owner-test')
  const owner = await ownerOf(join(dir, 'SKILL.md'), roots())
  assert.equal(owner.entry, dir)
  assert.equal(owner.scope, 'user')
  assert.equal(owner.deletable, true)
  assert.equal((await instructionOf(owner)).state, 'enabled')

  const flat = await makeFlatSkill(join(AGENTS, 'skills'), 'flat-owner')
  const flatOwner = await ownerOf(flat, roots())
  assert.equal(flatOwner.entry, flat)
  assert.equal((await instructionOf(flatOwner)).state, 'enabled')
})

test('toggle refuses paths outside the roots and linked entries', async () => {
  await assert.rejects(() => toggleSkill(join(TMP, 'elsewhere', 'SKILL.md'), true, roots()), /known root/)
  const outside = join(TMP, 'outside')
  await mkdir(outside, { recursive: true })
  await writeFile(join(outside, 'SKILL.md'), '---\nname: outside\ndescription: x\n---\n', 'utf8')
  const linkRoot = join(DSH, 'skills', 'linked')
  const linked = await symlink(outside, linkRoot, process.platform === 'win32' ? 'junction' : 'dir')
    .then(() => true, () => false)
  if (!linked) return
  const rows = await inventory(roots())
  const linkedRow = rows.find((row) => row.entry === linkRoot)
  assert.equal(linkedRow.link, true)
  assert.equal(linkedRow.writable, false)
  assert.equal(linkedRow.deletable, false)
  await assert.rejects(() => toggleSkill(linkRoot, true, roots()), /linked/)
})

test('deleteSkill permanently removes user directory and flat-file skills', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'disposable')
  const flat = await makeFlatSkill(join(AGENTS, 'skills'), 'flat-disposable')

  await deleteSkill(dir, roots())
  await assert.rejects(() => readFile(join(dir, 'SKILL.md'), 'utf8'))
  await deleteSkill(flat, roots())
  await assert.rejects(() => readFile(flat, 'utf8'))
  assert.deepEqual(await inventory(roots()), [])
})

test('deleteSkill refuses outside paths, non-skills and links', async () => {
  await assert.rejects(() => deleteSkill(join(TMP, 'elsewhere', 'SKILL.md'), roots()), /known root/)

  const notSkill = join(DSH, 'skills', 'not-a-skill')
  await mkdir(notSkill, { recursive: true })
  await assert.rejects(() => deleteSkill(notSkill, roots()), /no instruction file/)

  const outside = await makeDirSkill(TMP, 'outside-delete')
  await assert.rejects(() => deleteSkill(outside, roots()), /known root/)

  const linkRoot = join(DSH, 'skills', 'linked-delete')
  const linked = await symlink(outside, linkRoot, process.platform === 'win32' ? 'junction' : 'dir')
    .then(() => true, () => false)
  if (!linked) return
  await assert.rejects(() => deleteSkill(linkRoot, roots()), /linked/)
  assert.match(await readFile(join(outside, 'SKILL.md'), 'utf8'), /name: outside-delete/)
})

test('workspaceDirectories reads DSH 0.4 environment resources and the legacy path', () => {
  const first = join(TMP, 'environment', 'first')
  const second = join(TMP, 'environment', 'second')
  const registry = {
    environments: {
      get(id) {
        if (id !== 'env-1') return undefined
        return {
          resources: [
            { kind: 'dir', path: first },
            { kind: 'file', path: join(TMP, 'ignored') },
            { kind: 'dir', path: second },
          ],
        }
      },
    },
  }
  assert.deepEqual(workspaceDirectories(registry, { defaultEnvironmentId: 'env-1' }), [first, second])
  assert.deepEqual(workspaceDirectories(registry, { path: first }), [first])
  assert.deepEqual(workspaceDirectories(registry, { defaultEnvironmentId: 'unknown' }), [])
  assert.deepEqual(workspaceDirectories(registry, null), [])
})
