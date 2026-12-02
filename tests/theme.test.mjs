import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8')
  .match(/<script is:inline>([\s\S]*?)<\/script>/)[1];

function browser(saved, blocked = false) {
  const events = {};
  const root = { dataset: {} };
  const toggle = {
    hidden: true,
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, callback) { events[name] = callback; },
  };
  runInNewContext(script, {
    document: {
      documentElement: root,
      getElementById: () => toggle,
      addEventListener(name, callback) { events[name] = callback; },
    },
    localStorage: {
      getItem() { if (blocked) throw Error('Storage blocked'); return saved; },
      setItem(key, value) { if (blocked) throw Error('Storage blocked'); saved = value; },
    },
  });
  assert.equal(root.dataset.theme, saved === 'light' ? 'light' : 'dark');
  events.DOMContentLoaded();
  assert.equal(toggle.hidden, false);
  return { root, toggle, events, saved: () => saved };
}

const first = browser(null);
first.events.click();
assert.equal(first.root.dataset.theme, 'light');
assert.equal(first.toggle['aria-pressed'], 'false');
assert.equal(first.saved(), 'light');
const returning = browser(first.saved());
returning.events.click();
assert.equal(returning.saved(), 'dark');
browser('invalid');
const blocked = browser(null, true);
blocked.events.click();
assert.equal(blocked.root.dataset.theme, 'light');
console.log('Theme checks passed for default, toggle, persistence and unavailable storage.');
