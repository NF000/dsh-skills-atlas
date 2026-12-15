import assert from 'node:assert/strict'
import test from 'node:test'

let definition
globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      definition = value
    },
  },
}
await import('../client.js')
delete globalThis.window

const React = {
  createElement: (...args) => args,
  useState: (initial) => [initial, () => {}],
  useEffect: () => {},
  useCallback: (callback) => callback,
  useRef: (value) => ({ current: value }),
  Fragment: Symbol('Fragment'),
}

const module = definition.factory((name) => (name === 'react' ? React : {}))
assert.equal(module.inject.includes('slots'), true)
assert.equal(module.inject.includes('locale'), true)

test('the Client registers one page, one sidebar row and both dictionaries', () => {
  const registrations = []
  let dictionaries = null
  let selectedPanel = 'skills-atlas'
  const layout = {
    selectPanel(panel) {
      selectedPanel = panel
    },
  }
  const ctx = {
    locale: {
      register(namespace, values) {
        dictionaries = { namespace, values }
        return () => {}
      },
      bind() {
        return (key, params = {}) => {
          const value = dictionaries?.values?.zh?.[key] ?? key
          return String(value).replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ''))
        }
      },
    },
    effect(callback) {
      const disposer = callback()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    inject(names, callback) {
      return callback({ layout })
    },
    slots: {
      inject(name, callback) {
        return callback()
      },
      register(spec, component) {
        registrations.push({ spec, component })
        return () => {}
      },
    },
  }

  module.apply(ctx)

  assert.equal(dictionaries.namespace, 'dsh-skills-atlas')
  assert.equal(dictionaries.values.zh.title, 'Skills')
  assert.equal(dictionaries.values.en.title, 'Skills')
  assert.ok(dictionaries.values.zh.confirmTitle)
  assert.ok(dictionaries.values.en.confirmTitle)

  assert.equal(registrations.length, 2)
  const page = registrations.find((entry) => entry.spec.name === 'main')
  const row = registrations.find((entry) => entry.spec.name === 'sidebar.panellist')
  assert.ok(page)
  assert.ok(row)
  assert.equal(page.spec.key, 'skills-atlas')
  assert.equal(page.spec.locale, 'dsh-skills-atlas')
  assert.equal(typeof page.component, 'function')
  const injected = page.spec.inject()
  assert.equal(typeof injected.t, 'function')
  assert.equal(typeof injected.onBack, 'function')
  assert.equal(injected.t('title'), 'Skills')
  injected.onBack()
  assert.equal(selectedPanel, null)

  assert.equal(row.spec.id, 'skills-atlas')
  assert.equal(row.spec.locale, 'dsh-skills-atlas')
  assert.equal(row.spec.order, 2)
  assert.equal(row.spec.label(), 'Skills')
  assert.equal(typeof row.component, 'function')
})
