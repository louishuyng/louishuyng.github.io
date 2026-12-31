import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { stickers, packs } = await vite.ssrLoadModule('/src/data/stickers.ts');
  const { projects } = await vite.ssrLoadModule('/src/data/profile.ts');
  const { sheet } = await vite.ssrLoadModule('/src/stickers/sheet.ts');

  const drawn = [...sheet.matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(drawn).size, drawn.length, 'every drawing has its own id');
  for (const { id } of stickers) assert.ok(drawn.includes(id), `${id} is drawn`);

  // A sticker outside both the album and the packs could never be collected, so the set would never be full.
  const found = [...projects.map(project => project.sticker), ...packs.flat()];
  assert.deepEqual(found.toSorted(), stickers.map(sticker => sticker.id).toSorted());
  console.log(`Sticker checks passed: ${stickers.length} stickers, all drawn and all collectable.`);

  globalThis.addEventListener ??= () => {}; // Node has no page to click
  const { names, render } = await vite.ssrLoadModule('/src/scripts/sounds.ts');
  for (const name of names) {
    const sound = render(name);
    const peak = 20 * Math.log10(sound.reduce((top, value) => Math.max(top, Math.abs(value)), 0));
    assert.ok(peak > -21 && peak < -9, `${name} is as loud as its neighbours, not ${peak} dB`);
    assert.ok(Math.abs(sound.at(-1)) < .001, `${name} ends without a click`);
  }
  console.log(`Sound checks passed: ${names.length} sounds.`);
} finally {
  await vite.close();
}
