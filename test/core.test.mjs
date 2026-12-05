import assert from 'node:assert/strict'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'
import {
  batchSkills,
  emptyTrash,
  frontmatterOf,
  inventory,
  listTrash,
  mutationRoots,
  ownerOf,
  readSkillAt,
  restoreAllTrash,
  restoreTrash,
  toggleSkill,
  trashSkill,
  validateSkillContent,
  writeSkillContent,
  instructionOf,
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

test('content validation enforces a kebab-case name and a description', () => {
  assert.deepEqual(validateSkillContent('---\nname: good-name\ndescription: d\n---\n'), { name: 'good-name', description: 'd' })
  assert.throws(() => validateSkillContent('---\nname: Bad Name\ndescription: d\n---\n'), /kebab-case/)
  assert.throws(() => validateSkillContent('---\nname: ok\ndescription: \n---\n'), /description/)
  assert.throws(() => validateSkillContent('no fence'), /frontmatter/)
})

test('inventory finds directory, flat-file and disabled entries', async () => {
  await makeDirSkill(join(DSH, 'skills'), 'alpha')
  const flat = join(AGENTS, 'skills', 'beta.md')
  await writeFile(flat, '---\nname: beta\ndescription: flat\n---\n', 'utf8')
  const project = await makeDirSkill(join(WORKSPACE, '.dsh', 'skills'), 'gamma')

  let rows = await inventory({ registryRows: [], roots: roots(), profiles: [] })
  assert.deepEqual(rows.map((row) => row.name).sort(), ['alpha', 'beta', 'gamma'])
  assert.equal(rows.find((row) => row.name === 'gamma').workspace, WORKSPACE)

  await toggleSkill(project, true, roots())
  rows = await inventory({ registryRows: [], roots: roots(), profiles: [] })
  const disabled = rows.find((row) => row.name === 'gamma')
  assert.equal(disabled.state, 'disabled')
  assert.ok(disabled.path.endsWith('SKILL.md.disabled'))
  assert.equal(await readFile(join(project, 'SKILL.md.disabled'), 'utf8').then((text) => text.includes('name: gamma')), true)

  await toggleSkill(join(project, 'SKILL.md.disabled'), false, roots())
  rows = await inventory({ registryRows: [], roots: roots(), profiles: [] })
  assert.equal(rows.find((row) => row.name === 'gamma').state, 'enabled')
})

test('flat-file skills toggle by renaming the markdown file', async () => {
  const file = join(DSH, 'skills', 'flat.md')
  await writeFile(file, '---\nname: flat\ndescription: flat\n---\n', 'utf8')
  await toggleSkill(file, true, roots())
  assert.ok(await readFile(`${file}.disabled`, 'utf8'))
  await toggleSkill(`${file}.disabled`, false, roots())
  assert.ok(await readFile(file, 'utf8'))
})

test('toggle refuses paths outside the roots and linked entries', async () => {
  await assert.rejects(() => toggleSkill(join(TMP, 'elsewhere', 'SKILL.md'), true, roots()), /known root/)
  const outside = join(TMP, 'outside')
  await mkdir(outside, { recursive: true })
  await writeFile(join(outside, 'SKILL.md'), '---\nname: outside\ndescription: x\n---\n', 'utf8')
  const linkRoot = join(DSH, 'skills', 'linked')
  const { symlink } = await import('node:fs/promises')
  const linked = await symlink(outside, linkRoot, 'junction').then(() => true, () => false)
  if (!linked) return
  await assert.rejects(() => toggleSkill(linkRoot, true, roots()), /linked/)
})

test('ownerOf resolves instruction files and package entries', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'owner-test')
  const owner = await ownerOf(join(dir, 'SKILL.md'), roots())
  assert.equal(owner.entry, dir)
  assert.equal(owner.deletable, true)
  const instruction = await instructionOf(owner)
  assert.equal(instruction.state, 'enabled')

  const pkgProfile = join(TMP, 'profile')
  const pkg = join(pkgProfile, 'node_modules', 'demo-pkg')
  await mkdir(join(pkg, 'skills', 'nested'), { recursive: true })
  await writeFile(join(pkg, 'skills', 'nested', 'SKILL.md'), '---\nname: nested\ndescription: n\n---\n', 'utf8')
  const packageRoots = await import('../index.js').then((module) => module.packageRootsOf(pkgProfile))
  assert.deepEqual(packageRoots, [pkg])
  const rows = await inventory({ registryRows: [], roots: roots(), profiles: [{ name: 'web', dir: pkgProfile }] })
  const nested = rows.find((row) => row.name === 'nested')
  assert.equal(nested.category, 'external')
  assert.equal(nested.profile, 'web')
  assert.equal(nested.writable, true)
  assert.equal(nested.deletable, false)
})

test('trash and restore round-trip a user skill', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'disposable')
  const trashed = await trashSkill(dir, roots(), DSH)
  assert.match(trashed.id, /^[a-z0-9-]+$/i)
  assert.deepEqual((await listTrash(DSH)).map((entry) => entry.name), ['disposable'])
  await assert.rejects(() => readFile(join(dir, 'SKILL.md'), 'utf8'))
  await restoreTrash(trashed.id, DSH)
  assert.match(await readFile(join(dir, 'SKILL.md'), 'utf8'), /name: disposable/)
  assert.deepEqual(await listTrash(DSH), [])
})

test('delete is refused for workspace-owned skills', async () => {
  const dir = await makeDirSkill(join(WORKSPACE, '.dsh', 'skills'), 'repo-owned')
  await assert.rejects(() => trashSkill(dir, roots(), DSH), /only user-installed/)
})

test('writes validate, round-trip and refuse other entries', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'writable')
  const file = join(dir, 'SKILL.md')
  const next = '---\nname: writable\ndescription: updated\n---\n\nnew body\n'
  await writeSkillContent(file, next, roots())
  assert.equal(await readFile(file, 'utf8'), next)
  await assert.rejects(() => writeSkillContent(file, '---\nname: Bad\ndescription: x\n---\n', roots()), /kebab-case/)
  await assert.rejects(() => writeSkillContent(join(TMP, 'nope.md'), next, roots()), /known root/)
})

test('restore refuses an origin outside the skill roots', async () => {
  const id = 'fixture-1'
  const directory = join(DSH, '.skills-atlas', 'trash', id)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'entry'), 'x', 'utf8')
  await writeFile(join(directory, 'meta.json'), JSON.stringify({
    id, name: 'escape', kind: 'file', originPath: join(TMP, 'outside.md'), at: new Date().toISOString(),
  }), 'utf8')
  await assert.rejects(() => restoreTrash(id, DSH, roots()), /outside the skill roots/)
  await rm(directory, { recursive: true, force: true })
})

test('package files other than SKILL.md cannot be edited or toggled', async () => {
  const profile = join(TMP, 'profile-edit')
  const pkg = join(profile, 'node_modules', 'demo-pkg')
  await mkdir(pkg, { recursive: true })
  await writeFile(join(pkg, 'README.md'), '# readme\n', 'utf8')
  await writeFile(join(pkg, 'SKILL.md'), '---\nname: pkg-skill\ndescription: p\n---\n', 'utf8')
  const packageRoots = await import('../index.js').then((module) => module.packageRootsOf(profile))
  assert.deepEqual(packageRoots, [pkg])
  await assert.rejects(
    () => writeSkillContent(join(pkg, 'README.md'), '---\nname: pkg-skill\ndescription: p\n---\n', roots(), packageRoots),
    /only SKILL\.md/,
  )
  await assert.rejects(() => toggleSkill(join(pkg, 'README.md'), true, roots(), packageRoots), /only SKILL\.md/)
})

test('inventory reports spec problems per entry', async () => {
  const root = join(DSH, 'skills')
  const odd = join(root, 'odd-skill')
  await mkdir(odd, { recursive: true })
  await writeFile(join(odd, 'SKILL.md'), '---\nname: Odd Skill\ndescription: short\n---\n', 'utf8')
  const broken = join(root, 'no-frontmatter')
  await mkdir(broken, { recursive: true })
  await writeFile(join(broken, 'SKILL.md'), 'plain text, no frontmatter\n', 'utf8')

  const rows = await inventory({ registryRows: [], roots: roots(), profiles: [] })
  const oddRow = rows.find((row) => row.entry === odd)
  assert.ok(oddRow.issues.includes('invalid-name'))
  assert.ok(oddRow.issues.includes('name-mismatch'))
  assert.ok(oddRow.issues.includes('short-description'))
  const brokenRow = rows.find((row) => row.entry === broken)
  assert.ok(brokenRow.issues.includes('no-frontmatter'))
  assert.ok(brokenRow.issues.includes('missing-description'))
})

test('batchSkills reports each outcome and skips ineligible entries', async () => {
  const first = await makeDirSkill(join(DSH, 'skills'), 'batch-one')
  const second = await makeDirSkill(join(DSH, 'skills'), 'batch-two')
  const missing = join(DSH, 'skills', 'ghost')

  const results = await batchSkills([first, second, missing], 'disable', { roots: roots(), packageRoots: [], dshHome: DSH })
  assert.equal(results.filter((result) => result.ok).length, 2)
  assert.equal(results.find((result) => result.path === missing).ok, false)
  assert.ok(await readFile(join(first, 'SKILL.md.disabled'), 'utf8'))

  const enabled = await batchSkills([first, second], 'enable', { roots: roots(), packageRoots: [], dshHome: DSH })
  assert.equal(enabled.every((result) => result.ok && result.state === 'enabled'), true)

  const removed = await batchSkills([first, second], 'delete', { roots: roots(), packageRoots: [], dshHome: DSH })
  assert.equal(removed.every((result) => result.ok && result.id !== undefined), true)
  assert.deepEqual((await listTrash(DSH)).map((entry) => entry.name).sort(), ['batch-one', 'batch-two'])
})

test('trash can be emptied and restored in bulk', async () => {
  const first = await makeDirSkill(join(DSH, 'skills'), 'bulk-a')
  const second = await makeDirSkill(join(DSH, 'skills'), 'bulk-b')
  await trashSkill(first, roots(), DSH)
  await trashSkill(second, roots(), DSH)
  const restored = await restoreAllTrash(DSH, roots())
  assert.equal(restored.length, 2)
  assert.equal(restored.every((entry) => entry.ok), true)
  assert.ok(await readFile(join(first, 'SKILL.md'), 'utf8'))

  await trashSkill(first, roots(), DSH)
  await trashSkill(second, roots(), DSH)
  const emptied = await emptyTrash(DSH)
  assert.equal(emptied.removed, 2)
  assert.deepEqual(await listTrash(DSH), [])
})

test('package folder naming is not held to the user-root rule', async () => {
  const profile = join(TMP, 'profile-naming')
  const pkg = join(profile, 'node_modules', 'named-pkg')
  const folder = join(pkg, 'skills', 'folder-name')
  await mkdir(folder, { recursive: true })
  await writeFile(join(folder, 'SKILL.md'), '---\nname: different-name\ndescription: a long enough description here\n---\n', 'utf8')
  const rows = await inventory({ registryRows: [], roots: [], profiles: [{ name: 'web', dir: profile }] })
  const row = rows.find((entry) => entry.name === 'different-name')
  assert.ok(row !== undefined)
  assert.equal(row.issues.includes('name-mismatch'), false)
})

test('package examples are not installed as skills', async () => {
  const profile = join(TMP, 'profile-examples')
  const pkg = join(profile, 'node_modules', 'demo-pkg')
  const demo = join(pkg, 'examples', 'demo-skill')
  const real = join(pkg, 'skills', 'real-skill')
  await mkdir(demo, { recursive: true })
  await mkdir(real, { recursive: true })
  await writeFile(join(demo, 'SKILL.md'), '---\nname: demo-skill\ndescription: a long enough demo description\n---\n', 'utf8')
  await writeFile(join(real, 'SKILL.md'), '---\nname: real-skill\ndescription: a long enough real description\n---\n', 'utf8')
  const rows = await inventory({ registryRows: [], roots: [], profiles: [{ name: 'web', dir: profile }] })
  assert.equal(rows.some((entry) => entry.name === 'demo-skill'), false)
  assert.equal(rows.some((entry) => entry.name === 'real-skill'), true)
})

test('reads are confined to the known roots', async () => {
  const dir = await makeDirSkill(join(DSH, 'skills'), 'reader')
  const read = await readSkillAt(join(dir, 'SKILL.md'), [join(DSH, 'skills')])
  assert.match(read.content, /name: reader/)
  const outside = join(TMP, 'outside.txt')
  await writeFile(outside, 'secret', 'utf8')
  await assert.rejects(() => readSkillAt(outside, [join(DSH, 'skills')]), /outside/)
})
