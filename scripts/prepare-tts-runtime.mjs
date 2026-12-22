// Vendors the browser runtime of Fraunhofer IEM's "Designed Voices TTS"
// (github.com/fraunhofer-iem/designed-voices-tts, Apache-2.0) and rewrites the
// manifest so model/frontend payloads are fetched from the Hugging Face Space
// (and cached by the runtime via Cache Storage) while the JS glue is served
// locally.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SPACE = 'https://huggingface.co/spaces/Fraunhofer-IEM/designed-voices-tts';
const BASE = `${SPACE}/resolve/main`;

// Manifest URLs are resolved by the worker (`new URL(url, location.href)`
// and dynamic `import(url)`), so keep them relative to the worker file.
// That makes project-site hosting such as GitHub Pages /<repo>/ work.
const LOCAL_PREFIX = '../tts-runtime/';
const GLUE = new Map([
  ['/assets/ort/ort.wasm.min.mjs', `${LOCAL_PREFIX}ort.wasm.min.mjs`],
  ['/assets/phony/phony_wasm.js', `${LOCAL_PREFIX}phony_wasm.js`],
  ['/assets/phony-kale/phony_wasm.js', `${LOCAL_PREFIX}phony-kale_wasm.js`],
  ['/assets/phony-voca64/phony_wasm.js', `${LOCAL_PREFIX}phony-voca64_wasm.js`],
  ['/assets/nrmlz/nrmlz_wasm.js', `${LOCAL_PREFIX}nrmlz_wasm.js`],
  ['/assets/prosody-de/nrmlz_prosody.js', `${LOCAL_PREFIX}prosody_wasm.js`],
  ['/english.js', `${LOCAL_PREFIX}english.js`],
]);

async function getText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function save(rel, text) {
  const path = join(ROOT, rel);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text);
  return text.length;
}

const manifest = JSON.parse(await getText(`${SPACE}/raw/main/manifest.json`));

for (const asset of Object.values(manifest.assets)) {
  const local = GLUE.get(asset.url);
  if (local) {
    const path = local.slice(LOCAL_PREFIX.length);
    const text = await getText(`${SPACE}/resolve/main${asset.url}`);
    await save(`public/tts-runtime/${path}`, text);
    asset.url = local;
  } else {
    asset.url = `${BASE}${asset.url}`;
  }
}
await save('public/tts/manifest.json', JSON.stringify(manifest));

let worker = await getText(`${SPACE}/raw/main/worker.js`);
for (const [from, to] of [
  ['"/assets/ort/ort.wasm.min.mjs"', '"/tts-runtime/ort.wasm.min.mjs"'],
  ['"/assets/phony/phony_wasm.js"', '"/tts-runtime/phony_wasm.js"'],
  ['"/assets/nrmlz/nrmlz_wasm.js"', '"/tts-runtime/nrmlz_wasm.js"'],
  ['"/english.js"', '"/tts-runtime/english.js"'],
  ['"/assets/ort/"', '"/tts-runtime/ort/"'],
]) {
  if (!worker.includes(from)) throw new Error(`worker patch target missing: ${from}`);
  worker = worker.split(from).join(to);
}
// Keep the worker subpath-safe (GitHub Pages/project sites): relative imports
// resolve from the worker URL, and wasmPaths uses import.meta.url.
for (const [from, to] of [
  ['"/tts-runtime/ort.wasm.min.mjs"', '"../tts-runtime/ort.wasm.min.mjs"'],
  ['"/tts-runtime/phony_wasm.js"', '"../tts-runtime/phony_wasm.js"'],
  ['"/tts-runtime/nrmlz_wasm.js"', '"../tts-runtime/nrmlz_wasm.js"'],
  ['"/tts-runtime/english.js"', '"../tts-runtime/english.js"'],
  ['"/tts-runtime/ort/"', 'new URL("../tts-runtime/ort/", import.meta.url).href'],
  ['new Worker("/marker-worker.js"', 'new Worker(new URL("../tts/marker-worker.js", import.meta.url).href'],
]) {
  worker = worker.split(from).join(to);
}
await save('public/tts/worker.js', worker);

// The ORT wasm factory glue served from wasmPaths must match the ORT build
// bundled inside the Space worker; the wasm binary itself is fetched (verified)
// through the manifest.
const ortFactory = await getText(`${SPACE}/resolve/main/assets/ort/ort-wasm-simd-threaded.mjs`);
await save('public/tts-runtime/ort/ort-wasm-simd-threaded.mjs', ortFactory);

for (const rel of [
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'LICENSES/StyleTTS2.txt',
  'LICENSES/kale-upstream-notices.md',
  'LICENSES/kokoro.txt',
  'LICENSES/nrmlz-NOTICE',
  'LICENSES/phony-MIT.txt',
  'LICENSES/quickjs-emscripten-and-quickjs-MIT.txt',
  'LICENSES/onnxruntime-MIT.txt',
  'LICENSES/onnxruntime-ThirdPartyNotices.txt',
  'LICENSES/tiny-voca.txt',
  'LICENSES/julius-MIT.txt',
  'LICENSES/noble-hashes-MIT.txt',
  'LICENSES/dizione-NOTICE.md',
]) {
  try {
    const text = await getText(`${SPACE}/raw/main/${rel}`);
    await save(`public/tts/attribution/${rel}`, text);
  } catch (err) {
    console.warn(`skip ${rel}: ${err.message}`);
  }
}

console.log(`TTS runtime prepared: ${Object.keys(manifest.assets).length} manifest assets, ${manifest.models ? Object.keys(manifest.models).join(', ') : ''}`);
