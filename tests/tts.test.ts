// Regression tests for the vendored TTS manifest used on project sites.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const manifestUrl = new URL('../public/tts/manifest.json', import.meta.url);
const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8')) as {
  assets: Record<string, { url: string }>;
};

describe('TTS manifest', () => {
  it('keeps provider assets remote and local runtime modules relative', () => {
    const localAssets = Object.entries(manifest.assets).filter(([, asset]) => !/^https?:\/\//.test(asset.url));

    expect(localAssets.length).toBeGreaterThan(0);
    for (const [key, asset] of Object.entries(manifest.assets)) {
      if (/^https?:\/\//.test(asset.url)) continue;
      // Absolute `/tts-runtime/...` URLs escape a GitHub Pages project subpath.
      expect(asset.url, key).toMatch(/^\.\.\/tts-runtime\//);
    }
  });

  it('exposes the German prosody module as a worker-relative import', () => {
    // The worker dynamically imports this URL; it failed on /<repo>/ deployments
    // when it was an absolute `/tts-runtime/...` path.
    expect(manifest.assets['prosody.de.module']?.url).toBe('../tts-runtime/prosody_wasm.js');
  });
});
