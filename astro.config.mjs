import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://louishuyng.github.io',
  // The toolbar floats over the sticker tray.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
