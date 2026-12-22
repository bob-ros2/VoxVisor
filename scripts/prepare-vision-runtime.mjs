// Prepares local runtime assets for the Vision module:
//  - MediaPipe Tasks Vision WASM runtime (from node_modules)
//  - face-api.js model weights (from node_modules/@vladmandic/face-api/model)
//  - MediaPipe .task/.tflite models (downloaded once from Google model storage)
import { access, copyFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEST = join(ROOT, 'public', 'vision');
const MP_WASM = join(ROOT, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const FACEAPI_MODELS = join(ROOT, 'node_modules', '@vladmandic', 'face-api', 'model');

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function copy(src, dest) {
  await mkdir(dirname(dest), { recursive: true });
  if (!(await exists(src))) throw new Error(`Missing source asset: ${src}`);
  await copyFile(src, dest);
}

async function download(url, dest) {
  if (await exists(dest)) return;
  await mkdir(dirname(dest), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  await writeFile(dest, bytes);
}

// MediaPipe wasm runtime (FilesetResolver.forVisionTasks('/vision/wasm')).
for (const file of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
  await copy(join(MP_WASM, file), join(DEST, 'wasm', file));
}

// face-api.js weights (TinyFaceDetector + 68 landmarks + recognition + expressions).
const faceApiFiles = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model.bin',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model.bin',
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model.bin',
  'face_expression_model-weights_manifest.json',
  'face_expression_model.bin',
];
for (const file of faceApiFiles) {
  await copy(join(FACEAPI_MODELS, file), join(DEST, 'faceapi', file));
}

// MediaPipe task models (cached locally after first prepare run).
await download(
  'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
  join(DEST, 'models', 'efficientdet_lite0.tflite'),
);
await download(
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
  join(DEST, 'models', 'gesture_recognizer.task'),
);

// License/attribution texts for the bundled vision runtimes.
await copy(
  join(ROOT, 'node_modules', '@mediapipe', 'tasks-vision', 'LICENSE'),
  join(DEST, 'attribution', 'mediapipe-tasks-vision-LICENSE'),
);
await copy(
  join(ROOT, 'node_modules', '@vladmandic', 'face-api', 'LICENSE'),
  join(DEST, 'attribution', 'face-api-LICENSE'),
);

console.log('Vision runtime prepared in public/vision');
