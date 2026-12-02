// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';

// Rule book Part 6 (stack) and Part 17 (GitHub Pages hosting).
export default defineConfig({
  output: 'static',
  site: 'https://lukamontessori-rgb.github.io',
  base: '/INSIDE',
  // GitHub Pages serves every page as <path>/index.html and redirects
  // /INSIDE/about to /INSIDE/about/, so all URLs end in a slash.
  trailingSlash: 'always',
  integrations: [react()],
  // No code blocks on INSIDE pages; Shiki's inline styles would break the CSP.
  markdown: { syntaxHighlight: false },

  // Part 5.2: one self-hosted font file (see scripts/build-fonts.py).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/inter-var-latin.woff2'],
            weight: '400 700',
            style: 'normal',
          },
        ],
      },
    },
  ],

  // Part 16.7: GitHub Pages cannot send headers, so the Content Security
  // Policy is a <meta http-equiv> tag. Astro writes it into the <head> of
  // every page and adds a hash for every inline script and style it emits.
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        // The KTX2 decoder runs the Basis transcoder in workers made from blob: URLs.
        "worker-src 'self' blob:",
      ],
      // The meshopt decoder compiles WebAssembly ('wasm-unsafe-eval' allows
      // only that, not eval()). Agreed by Luka on 2026-12-02 (Part 16.7).
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'"] },
    },
  },
});
