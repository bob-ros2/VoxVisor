// Copies the ONNX Runtime WASM runtime shipped with transformers.js into
// public/ort so the STT worker loads it locally instead of from a CDN.
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'node_modules', 'onnxruntime-web', 'dist');
const DEST = join(ROOT, 'public', 'ort');

const FILES = [
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
  'ort-wasm-simd-threaded.asyncify.mjs',
  'ort-wasm-simd-threaded.asyncify.wasm',
];

await mkdir(DEST, { recursive: true });
for (const file of FILES) {
  await copyFile(join(SRC, file), join(DEST, file));
}
console.log(`ORT runtime copied to public/ort (${FILES.length} files)`);
