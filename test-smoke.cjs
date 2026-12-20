/* Dependency-free smoke test for module loading, Theme API use and cleanup. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

let definition;
const attributes = new Map();
const variables = new Map();
const root = {
  style: {
    setProperty: (name, value) => variables.set(name, value),
    getPropertyValue: (name) => variables.get(name) || '',
    removeProperty: (name) => variables.delete(name),
  },
  setAttribute: (name, value) => attributes.set(name, value),
  getAttribute: (name) => attributes.has(name) ? attributes.get(name) : null,
  removeAttribute: (name) => attributes.delete(name),
};
let styleAttached = false;
const cleanups = [];
const registrations = [];
const context = {
  console,
  localStorage: { getItem: () => null, setItem: () => {} },
  window: { addEventListener: () => {}, removeEventListener: () => {} },
  document: {
    documentElement: root,
    head: { appendChild: () => { styleAttached = true; } },
    createElement: () => ({ id: '', textContent: '', remove: () => { styleAttached = false; } }),
  },
};
context.window.__ModuleLoader__ = { load: (value) => { definition = value; } };
vm.runInNewContext(fs.readFileSync(require.resolve('./client.js'), 'utf8'), context, { filename: 'client.js' });
assert.equal(definition.id, '@local/theme-studio');
const React = { createElement: () => ({}), useEffect: () => {}, useRef: () => ({}), useState: () => [], useSyncExternalStore: () => ({}) };
const plugin = definition.factory(() => React);
let snapshot = { preference: 'system', active: { colorScheme: 'light' }, fontSizes: { text: 13 }, fontFamilies: { text: 'initial-font' } };
const overrides = [];
let overrideDisposed = false;
const ctx = {
  locale: { bind: () => (key) => key, register: () => () => {} },
  effect: (callback) => { cleanups.push(callback()); },
  on: () => () => {},
  theme: {
    getTheme: () => snapshot,
    setTheme: (id) => { snapshot = { ...snapshot, preference: id, active: { colorScheme: id } }; },
    setFontSize: (_role, value) => { snapshot = { ...snapshot, fontSizes: { text: value } }; },
    setFontFamily: (_role, value) => { snapshot = { ...snapshot, fontFamilies: { text: value } }; },
    overrideTokens: (source, tokens) => {
      assert.equal(source, '@local/theme-studio');
      overrides.push(tokens);
      return () => { overrideDisposed = true; };
    },
  },
  slots: {
    inject: (name, callback) => callback(),
    register: (options, component) => { registrations.push({ options, component }); },
  },
};
plugin.apply(ctx);
assert.equal(attributes.get('data-dts-theme'), 'deep-space');
assert.equal(attributes.get('data-dts-mode'), 'dark');
assert.equal(attributes.get('data-dts-fit'), 'cover');
assert.equal(variables.has('--dsw-alias-bg-base'), false);
assert.equal(overrides.at(-1)['--dsw-alias-bg-base'].dark, '#080e1c');
assert.equal(overrides.at(-1)['--dsw-alias-bg-base'].light, '#edf3fc');
assert.equal(overrides.at(-1)['--dsw-alias-brand-primary'].dark, '#72a7ff');
assert.equal(snapshot.preference, 'dark');
assert.equal(snapshot.fontSizes.text, 14);
assert.equal(snapshot.fontFamilies.text, '');
assert.equal(styleAttached, true);
assert.deepEqual(registrations.map((entry) => entry.options.name), ['conversation.session.header.utilities', 'settings.section']);
cleanups.reverse().forEach((cleanup) => { if (typeof cleanup === 'function') cleanup(); });
assert.equal(attributes.has('data-dts-theme'), false);
assert.equal(variables.has('--dts-background-image'), false);
assert.equal(styleAttached, false);
assert.equal(overrideDisposed, true);
assert.equal(snapshot.preference, 'system');
assert.equal(snapshot.fontSizes.text, 13);
assert.equal(snapshot.fontFamilies.text, 'initial-font');
console.log('Theme Studio smoke test passed.');
