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
} finally {
  await vite.close();
}
