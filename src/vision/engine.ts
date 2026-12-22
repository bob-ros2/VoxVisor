import { FilesetResolver, GestureRecognizer, ObjectDetector } from '@mediapipe/tasks-vision';
import * as faceapi from '@vladmandic/face-api';
import { t } from '../i18n';
import { boxArea, estimateGaze, gazeLabelDe, matchKnownFace, normalizeBox } from './logic';
import {
  addKnownFaceDescriptor,
  loadKnownFaces,
  removeKnownFace,
  saveKnownFaces,
  type KnownFace,
} from './store';
import {
  DEFAULT_VISION_OPTIONS,
  EXPRESSION_LABELS_DE,
  GESTURE_LABELS_DE,
  OBJECT_LABELS_DE,
  localizedExpressionLabel,
  localizedGestureLabel,
  localizedGazeLabel,
  localizedHandedness,
  localizedObjectLabel,
  type FaceResult,
  type GesturePoint,
  type GestureResult,
  type KnownFaceSummary,
  type ObjectResult,
  type VisionBox,
  type VisionOptions,
  type VisionState,
} from './types';

const OPTIONS_KEY = 'voxvisor.vision.options.v1';

interface Models {
  objects: ObjectDetector;
  gestures: GestureRecognizer;
  delegate: string;
}

interface RawFace {
  box: VisionBox;
  descriptor: Float32Array;
}

function loadOptions(): VisionOptions {
  try {
    const raw = localStorage.getItem(OPTIONS_KEY);
    if (!raw) return { ...DEFAULT_VISION_OPTIONS };
    const parsed = JSON.parse(raw) as Partial<VisionOptions>;
    return {
      ...DEFAULT_VISION_OPTIONS,
      ...parsed,
      privacy: parsed.privacy === 'all' || parsed.privacy === 'unknown' ? parsed.privacy : 'off',
    };
  } catch {
    return { ...DEFAULT_VISION_OPTIONS };
  }
}

function saveOptions(options: VisionOptions): void {
  try {
    localStorage.setItem(OPTIONS_KEY, JSON.stringify(options));
  } catch {
    /* ignore */
  }
}

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export class VisionEngine {
  readonly options: VisionOptions;
  private state: VisionState;
  private known: KnownFace[];
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private pixelCanvas: HTMLCanvasElement | null = null;
  private stream: MediaStream | null = null;
  private models: Models | null = null;
  private modelsPromise: Promise<void> | null = null;
  private raf = 0;
  private running = false;
  private objectBusy = false;
  private gestureBusy = false;
  private faceBusy = false;
  private lastObjectsAt = 0;
  private lastGesturesAt = 0;
  private lastFacesAt = 0;
  private lastVideoTime = -1;
  private timestamp = 0;
  private latestFaceRaw: RawFace[] = [];
  private frameTimes: number[] = [];
  private lastFpsEmit = 0;

  constructor(private readonly onChange: () => void = () => {}) {
    this.options = loadOptions();
    this.known = loadKnownFaces();
    this.state = {
      ready: false,
      loading: false,
      loadingMessage: '',
      running: false,
      error: '',
      options: { ...this.options },
      objects: [],
      faces: [],
      gestures: [],
      knownFaces: this.summarizeKnown(),
      fps: 0,
      backend: { mediapipe: '–', tfjs: '–' },
    };
  }

  private summarizeKnown(): KnownFaceSummary[] {
    return this.known.map((face) => ({ name: face.name, count: face.descriptors.length }));
  }

  getState(): VisionState {
    return {
      ...this.state,
      options: { ...this.state.options },
      backend: { ...this.state.backend },
      knownFaces: this.state.knownFaces.map((face) => ({ ...face })),
    };
  }

  getKnownFaces(): KnownFaceSummary[] {
    return this.summarizeKnown();
  }

  private emit(): void {
    this.onChange();
  }

  setOptions(patch: Partial<VisionOptions>): void {
    Object.assign(this.options, patch);
    this.state.options = { ...this.options };
    saveOptions(this.options);
    if (!this.options.objects) this.state.objects = [];
    if (!this.options.gestures) this.state.gestures = [];
    if (!this.options.faces && !this.options.expressions && !this.options.gaze && this.options.privacy === 'off') {
      this.state.faces = [];
    }
    this.emit();
  }

  async start(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<void> {
    if (this.running) return;
    this.video = video;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.pixelCanvas ??= document.createElement('canvas');
    this.state.error = '';
    this.state.loadingMessage = t('Models are loading …');
    this.emit();
    const targetVideo = video;
    try {
      await this.ensureModels();
      // The view may have been left (stop() clears video) while models loaded.
      if (this.video !== targetVideo) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(t('Camera access is not available in this context (HTTPS or localhost required).'));
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (this.video !== targetVideo) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      this.stream = stream;
      video.srcObject = this.stream;
      video.muted = true;
      video.playsInline = true;
      await video.play();
      this.running = true;
      this.state.running = true;
      this.lastVideoTime = -1;
      this.frameTimes = [];
      this.raf = requestAnimationFrame(this.loop);
    } catch (err) {
      this.cleanupStream();
      this.running = false;
      this.state.running = false;
      this.state.error = err instanceof Error ? err.message : String(err);
      this.emit();
      throw err;
    } finally {
      this.state.loading = false;
      this.emit();
    }
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    this.running = false;
    this.cleanupStream();
    this.state.running = false;
    this.state.objects = [];
    this.state.faces = [];
    this.state.gestures = [];
    this.state.fps = 0;
    this.latestFaceRaw = [];
    this.frameTimes = [];
    this.emit();
  }

  private cleanupStream(): void {
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = null;
    if (this.video) {
      try {
        this.video.pause();
      } catch {
        /* ignore */
      }
      this.video.srcObject = null;
    }
    this.video = null;
    this.canvas = null;
    this.ctx = null;
  }

  private async ensureModels(): Promise<void> {
    if (this.models) return;
    if (this.modelsPromise) {
      await this.modelsPromise;
      return;
    }
    this.state.loading = true;
    this.modelsPromise = (async () => {
      // ----- face-api (TFJS) -----
      this.state.loadingMessage = t('Loading face models (detection, expression, embeddings) …');
      this.emit();
      // face-api types expose only a subset of tfjs; the runtime has the full backend API.
      const tf = faceapi.tf as unknown as {
        setBackend(name: string): Promise<boolean>;
        ready(): Promise<void>;
        getBackend(): string;
      };
      try {
        const webgl = await tf.setBackend('webgl');
        if (webgl) await tf.ready();
        else await tf.setBackend('cpu');
      } catch {
        await tf.setBackend('cpu').catch(() => false);
      }
      const faceBase = `${import.meta.env.BASE_URL}vision/faceapi`;
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(faceBase),
        faceapi.nets.faceLandmark68Net.loadFromUri(faceBase),
        faceapi.nets.faceRecognitionNet.loadFromUri(faceBase),
        faceapi.nets.faceExpressionNet.loadFromUri(faceBase),
      ]);

      // ----- MediaPipe Tasks Vision (objects + hand gestures) -----
      this.state.loadingMessage = t('Loading object and gesture recognition …');
      this.emit();
      const fileset = await FilesetResolver.forVisionTasks(`${import.meta.env.BASE_URL}vision/wasm`);
      const objectOptions = (delegate: 'GPU' | 'CPU') => ({
        baseOptions: { modelAssetPath: `${import.meta.env.BASE_URL}vision/models/efficientdet_lite0.tflite`, delegate },
        runningMode: 'VIDEO' as const,
        scoreThreshold: 0.35,
        maxResults: 8,
      });
      const gestureOptions = (delegate: 'GPU' | 'CPU') => ({
        baseOptions: { modelAssetPath: `${import.meta.env.BASE_URL}vision/models/gesture_recognizer.task`, delegate },
        runningMode: 'VIDEO' as const,
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      let delegate = 'GPU';
      let objects: ObjectDetector;
      let gestures: GestureRecognizer;
      try {
        [objects, gestures] = await Promise.all([
          ObjectDetector.createFromOptions(fileset, objectOptions('GPU')),
          GestureRecognizer.createFromOptions(fileset, gestureOptions('GPU')),
        ]);
      } catch {
        delegate = 'CPU';
        [objects, gestures] = await Promise.all([
          ObjectDetector.createFromOptions(fileset, objectOptions('CPU')),
          GestureRecognizer.createFromOptions(fileset, gestureOptions('CPU')),
        ]);
      }
      this.models = { objects, gestures, delegate };
      this.state.ready = true;
      this.state.backend = {
        mediapipe: delegate,
        tfjs: typeof tf.getBackend === 'function' ? tf.getBackend() : '–',
      };
    })();
    try {
      await this.modelsPromise;
    } catch (err) {
      this.modelsPromise = null;
      this.state.ready = false;
      this.state.error = err instanceof Error ? err.message : String(err);
      throw err;
    } finally {
      this.state.loading = false;
      this.emit();
    }
  }

  private nextTimestamp(): number {
    this.timestamp = Math.max(Math.round(performance.now()), this.timestamp + 1);
    return this.timestamp;
  }

  private loop = (now: number): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    this.trackFps(now);
    this.draw();
    const video = this.video;
    if (!video || !this.models || video.readyState < 2 || video.videoWidth === 0) return;
    if (video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = video.currentTime;
    const options = this.options;
    if (options.objects && !this.objectBusy && now - this.lastObjectsAt >= 500) {
      this.lastObjectsAt = now;
      this.runObjects();
    }
    if (options.gestures && !this.gestureBusy && now - this.lastGesturesAt >= 140) {
      this.lastGesturesAt = now;
      this.runGestures();
    }
    const needsFaces = options.faces || options.expressions || options.gaze || options.privacy !== 'off';
    if (needsFaces && !this.faceBusy && now - this.lastFacesAt >= 320) {
      this.lastFacesAt = now;
      void this.runFaces();
    }
  };

  private trackFps(now: number): void {
    this.frameTimes.push(now);
    while (this.frameTimes.length && now - this.frameTimes[0] > 1000) this.frameTimes.shift();
    if (now - this.lastFpsEmit > 700) {
      this.lastFpsEmit = now;
      const fps = this.frameTimes.length;
      if (fps !== this.state.fps) {
        this.state.fps = fps;
        this.emit();
      }
    }
  }

  private reportError(err: unknown): void {
    const message = err instanceof Error ? err.message : String(err);
    if (this.state.error !== message) {
      this.state.error = message;
      this.emit();
    }
  }

  private runObjects(): void {
    const video = this.video;
    const model = this.models?.objects;
    if (!video || !model) return;
    this.objectBusy = true;
    try {
      const result = model.detectForVideo(video, this.nextTimestamp());
      const frameW = video.videoWidth;
      const frameH = video.videoHeight;
      const objects: ObjectResult[] = [];
      for (const detection of result.detections) {
        const category = detection.categories[0];
        if (!category) continue;
        const box = detection.boundingBox;
        if (!box) continue;
        const label = category.categoryName ?? 'object';
        objects.push({
          label,
          labelDe: OBJECT_LABELS_DE[label.toLowerCase()] ?? label,
          score: category.score,
          box: normalizeBox(box.originX, box.originY, box.width, box.height, frameW, frameH),
        });
      }
      this.state.objects = objects;
      this.emit();
    } catch (err) {
      this.reportError(err);
    } finally {
      this.objectBusy = false;
    }
  }

  private runGestures(): void {
    const video = this.video;
    const model = this.models?.gestures;
    if (!video || !model) return;
    this.gestureBusy = true;
    try {
      const result = model.recognizeForVideo(video, this.nextTimestamp());
      const gestures: GestureResult[] = [];
      const handCount = Math.max(result.gestures?.length ?? 0, result.landmarks?.length ?? 0);
      for (let i = 0; i < handCount; i++) {
        const categories = result.gestures?.[i] ?? [];
        const top = categories[0];
        const gesture = top?.categoryName ?? 'None';
        const score = top?.score ?? 0;
        const handed = result.handedness?.[i]?.[0]?.categoryName ?? '';
        const landmarks: GesturePoint[] = (result.landmarks?.[i] ?? []).map((p) => ({ x: p.x, y: p.y }));
        if (!landmarks.length) continue;
        gestures.push({
          gesture,
          gestureDe: GESTURE_LABELS_DE[gesture] ?? gesture,
          score,
          handedness: handed,
          handednessDe: handed === 'Left' ? 'links' : handed === 'Right' ? 'rechts' : '',
          landmarks,
        });
      }
      this.state.gestures = gestures;
      this.emit();
    } catch (err) {
      this.reportError(err);
    } finally {
      this.gestureBusy = false;
    }
  }

  private async runFaces(): Promise<void> {
    const video = this.video;
    if (!video || this.faceBusy) return;
    this.faceBusy = true;
    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.4 }))
        .withFaceLandmarks()
        .withFaceExpressions()
        .withFaceDescriptors();
      const frameW = video.videoWidth;
      const frameH = video.videoHeight;
      const options = this.options;
      const raw: RawFace[] = [];
      const faces: FaceResult[] = [];
      for (const face of detections) {
        const rawBox = face.detection.box;
        if (!rawBox) continue;
        const box = normalizeBox(rawBox.x, rawBox.y, rawBox.width, rawBox.height, frameW, frameH);
        const descriptor = face.descriptor;
        raw.push({ box, descriptor });
        let expression = '';
        let expressionDe = '';
        if (options.expressions) {
          const scores = face.expressions as unknown as Record<string, number>;
          let best = '';
          let bestScore = -1;
          for (const [key, value] of Object.entries(scores)) {
            if (typeof value === 'number' && value > bestScore) {
              bestScore = value;
              best = key;
            }
          }
          expression = best;
          expressionDe = EXPRESSION_LABELS_DE[best] ?? best;
        }
        let gaze = '';
        let gazeDe = '';
        if (options.gaze) {
          gaze = estimateGaze(face.landmarks.positions);
          gazeDe = gazeLabelDe(gaze);
        }
        let name: string | null = null;
        let distance: number | null = null;
        if (options.faces) {
          const match = matchKnownFace(this.known, descriptor);
          if (match) {
            name = match.name;
            distance = match.distance;
          }
        }
        faces.push({
          name,
          known: Boolean(name),
          distance,
          expression,
          expressionDe,
          gaze,
          gazeDe,
          box,
          score: face.detection.score,
        });
      }
      this.latestFaceRaw = raw;
      this.state.faces = faces;
      this.emit();
    } catch (err) {
      this.reportError(err);
    } finally {
      this.faceBusy = false;
    }
  }

  /** Enrolls the largest currently detected face under `name`. */
  enrollFace(name: string): { ok: boolean; error?: string; name?: string; count?: number } {
    const trimmed = name.trim();
    if (!trimmed) return { ok: false, error: t('Please enter a name.') };
    if (!this.latestFaceRaw.length) {
      return {
        ok: false,
        error: t('No face detected in the current image. Point the camera at a face and try again.'),
      };
    }
    const largest = this.latestFaceRaw.reduce((best, face) => (boxArea(face.box) > boxArea(best.box) ? face : best));
    try {
      const { faces, count } = addKnownFaceDescriptor(this.known, trimmed, largest.descriptor);
      this.known = faces;
      saveKnownFaces(faces);
      this.state.knownFaces = this.summarizeKnown();
      this.emit();
      return { ok: true, name: trimmed, count };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  removeFace(name: string): void {
    this.known = removeKnownFace(this.known, name);
    saveKnownFaces(this.known);
    this.state.knownFaces = this.summarizeKnown();
    this.emit();
  }

  // ---------- Drawing ----------

  private draw(): void {
    const video = this.video;
    const canvas = this.canvas;
    const ctx = this.ctx;
    if (!video || !canvas || !ctx || video.readyState < 2 || video.videoWidth === 0) return;
    const W = video.videoWidth;
    const H = video.videoHeight;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, W, H);
    ctx.restore();

    const options = this.options;
    // Privacy pixelation over face regions (drawn on the mirrored canvas).
    if (options.privacy !== 'off') {
      for (const face of this.state.faces) {
        if (options.privacy === 'unknown' && face.known) continue;
        this.pixelate(ctx, video, face.box, W, H);
      }
    }

    const lineWidth = Math.max(2, W / 320);
    if (options.objects) {
      for (const obj of this.state.objects) {
        this.drawBox(
          ctx,
          obj.box,
          W,
          H,
          '#6ea0ff',
          `${localizedObjectLabel(obj.label, obj.labelDe)} ${Math.round(obj.score * 100)} %`,
          lineWidth,
          false,
        );
      }
    }
    if (options.faces || options.expressions || options.gaze) {
      for (const face of this.state.faces) {
        const parts = [face.known && face.name ? face.name : t('Unknown')];
        if (options.expressions && face.expressionDe) {
          parts.push(localizedExpressionLabel(face.expression, face.expressionDe));
        }
        if (options.gaze && face.gazeDe) {
          parts.push(`${t('Gaze')} ${localizedGazeLabel(face.gaze, face.gazeDe)}`);
        }
        this.drawBox(
          ctx,
          face.box,
          W,
          H,
          face.known ? '#42d7a4' : '#f5b453',
          parts.join(' · '),
          lineWidth,
          !face.known,
        );
      }
    }
    if (options.gestures) {
      for (const gesture of this.state.gestures) this.drawHand(ctx, gesture, W, H, lineWidth);
    }
  }

  private pixelate(ctx: CanvasRenderingContext2D, video: HTMLVideoElement, box: VisionBox, W: number, H: number): void {
    const small = this.pixelCanvas;
    if (!small) return;
    const padX = box.w * 0.08;
    const padY = box.h * 0.08;
    const srcX = Math.max(0, (box.x - padX) * W);
    const srcY = Math.max(0, (box.y - padY) * H);
    const srcW = Math.min(W - srcX, (box.w + padX * 2) * W);
    const srcH = Math.min(H - srcY, (box.h + padY * 2) * H);
    if (srcW <= 1 || srcH <= 1) return;
    const destX = (1 - box.x - box.w) * W - padX * W;
    const destY = (box.y - padY) * H;
    const destW = (box.w + padX * 2) * W;
    const destH = (box.h + padY * 2) * H;
    const sw = Math.max(4, Math.round(destW / 16));
    const sh = Math.max(4, Math.round(destH / 16));
    if (small.width !== sw) small.width = sw;
    if (small.height !== sh) small.height = sh;
    const sctx = small.getContext('2d');
    if (!sctx) return;
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(video, srcX, srcY, srcW, srcH, 0, 0, sw, sh);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, sw, sh, destX, destY, destW, destH);
    ctx.restore();
  }

  private drawBox(
    ctx: CanvasRenderingContext2D,
    box: VisionBox,
    W: number,
    H: number,
    color: string,
    label: string,
    lineWidth: number,
    dashed: boolean,
  ): void {
    const x = (1 - box.x - box.w) * W;
    const y = box.y * H;
    const w = box.w * W;
    const h = box.h * H;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([8, 6]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
    ctx.font = `600 ${Math.max(12, Math.round(W / 44))}px system-ui, sans-serif`;
    const textW = ctx.measureText(label).width;
    const padX = 6;
    const chipH = Math.max(19, Math.round(W / 34));
    const chipX = Math.max(0, Math.min(W - textW - padX * 2, x));
    const chipY = y - chipH - 4 < 0 ? y + 4 : y - chipH - 4;
    ctx.fillStyle = 'rgba(8, 12, 21, 0.84)';
    ctx.fillRect(chipX, chipY, textW + padX * 2, chipH);
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, chipX + padX, chipY + chipH / 2 + 1);
    ctx.restore();
  }

  private drawHand(ctx: CanvasRenderingContext2D, gesture: GestureResult, W: number, H: number, lineWidth: number): void {
    const color = '#c08cff';
    const toCanvas = (p: GesturePoint) => ({ x: (1 - p.x) * W, y: p.y * H });
    const points = gesture.landmarks.map(toCanvas);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, lineWidth * 0.7);
    ctx.beginPath();
    for (const [a, b] of HAND_CONNECTIONS) {
      if (!points[a] || !points[b]) continue;
      ctx.moveTo(points[a].x, points[a].y);
      ctx.lineTo(points[b].x, points[b].y);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (const p of points) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(2, lineWidth * 0.9), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    let minX = 1;
    let minY = 1;
    let maxX = 0;
    let maxY = 0;
    for (const p of gesture.landmarks) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    if (maxX > minX) {
      const box: VisionBox = {
        x: Math.max(0, minX - 0.02),
        y: Math.max(0, minY - 0.02),
        w: Math.min(1, maxX - minX + 0.04),
        h: Math.min(1, maxY - minY + 0.04),
      };
      const handed = localizedHandedness(gesture.handedness, gesture.handednessDe);
      const label = `${localizedGestureLabel(gesture.gesture, gesture.gestureDe)}${handed ? ` (${handed})` : ''}${gesture.score > 0 ? ` ${Math.round(gesture.score * 100)} %` : ''}`;
      this.drawBox(ctx, box, W, H, color, label, lineWidth, false);
    }
  }
}
