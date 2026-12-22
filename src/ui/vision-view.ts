import type { App } from '../app';
import { t } from '../i18n';
import {
  localizedExpressionLabel,
  localizedGestureLabel,
  localizedGazeLabel,
  localizedHandedness,
  localizedObjectLabel,
  type PrivacyMode,
} from '../vision/types';
import { icon } from './dom';
import type { View } from './view';

export function createVisionView(app: App): View {
  const engine = app.vision;
  const el = document.createElement('div');
  el.className = 'view';
  el.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">${t('Camera & local detection')}</p>
        <h1>${t('Vision')}</h1>
        <p class="lede">${t('Objects, gestures, faces, expression and gaze direction – detected live via webcam, fully local in the browser. Nothing is uploaded or stored.')}</p>
      </div>
    </header>

    <div class="panel">
      <div class="row-between">
        <div class="row-gap">
          <button id="vision-toggle" class="btn btn-primary btn-lg">${icon('mic')}<span>${t('Start camera')}</span></button>
          <span id="vision-status" class="status-text">${t('Vision: camera off')}</span>
        </div>
        <div class="row-gap">
          <span class="badge" id="vision-fps">0 fps</span>
          <span class="badge" id="vision-backend">–</span>
        </div>
      </div>

      <div id="vision-error" class="alert alert-error mt-12 hidden">${icon('alert')}<span id="vision-error-text"></span></div>

      <div class="vision-stage mt-12" id="vision-stage">
        <video id="vision-video" playsinline muted style="display:none"></video>
        <canvas id="vision-canvas"></canvas>
        <div class="vision-placeholder" id="vision-placeholder">
          ${icon('eye')}
          <strong>${t('Camera is off')}</strong>
          <span>${t('Start the camera to detect objects, gestures and faces locally.')}</span>
        </div>
        <div class="vision-loading hidden" id="vision-loading">
          <div class="progress-bar indeterminate"><div></div></div>
          <span id="vision-loading-text">${t('Models are loading …')}</span>
        </div>
      </div>

      <div class="field-grid mt-16">
        <div class="field">
          <span class="label">${t('Features')}</span>
          <div class="option-grid">
            <label class="check"><input type="checkbox" data-opt="objects" /> <span>${t('Object detection')}</span></label>
            <label class="check"><input type="checkbox" data-opt="gestures" /> <span>${t('Gestures & hands')}</span></label>
            <label class="check"><input type="checkbox" data-opt="faces" /> <span>${t('Recognize faces')}</span></label>
            <label class="check"><input type="checkbox" data-opt="expressions" /> <span>${t('Facial expression')}</span></label>
            <label class="check"><input type="checkbox" data-opt="gaze" /> <span>${t('Gaze direction (estimate)')}</span></label>
          </div>
        </div>
        <div class="field">
          <label for="vision-privacy">${t('Pixelate faces')}</label>
          <select id="vision-privacy">
            <option value="off">${t('Off (all faces visible)')}</option>
            <option value="unknown">${t('Pixelate unknown faces only')}</option>
            <option value="all">${t('Pixelate all faces')}</option>
          </select>
          <span class="hint">${t('Pixelation happens on the displayed canvas – the camera image stays in the browser.')}</span>
        </div>
      </div>
    </div>

    <div class="panel">
      <h2>${icon('eye')} ${t('Known faces')}</h2>
      <div class="row-gap">
        <input id="vision-name" type="text" placeholder="${t('Name, e.g. Alex')}" autocomplete="off" style="max-width: 260px" />
        <button id="vision-enroll" class="btn">${icon('plus')}<span>${t('Enroll current face')}</span></button>
        <span id="vision-enroll-msg" class="status-text"></span>
      </div>
      <p class="inline-note mt-8">${t('Point the camera at a face and click “Enroll current face”. Only a 128-dimensional embedding vector is stored locally in your browser (up to 8 examples per name).')}</p>
      <div class="chips mt-12" id="vision-known"></div>
    </div>

    <div class="results-grid">
      <div class="panel">
        <h2>${t('Objects')}</h2>
        <div class="result-list" id="vision-objects"></div>
      </div>
      <div class="panel">
        <h2>${t('Gestures')}</h2>
        <div class="result-list" id="vision-gestures"></div>
      </div>
      <div class="panel">
        <h2>${t('Faces')}</h2>
        <div class="result-list" id="vision-faces"></div>
      </div>
    </div>

    <div class="panel">
      <div class="alert alert-info">${icon('alert')}<span>${t('All models (MediaPipe EfficientDet-Lite0, MediaPipe Gesture Recognizer, face-api.js TinyFaceDetector/FaceRecognition) run locally in the browser. No images, videos or embeddings are sent to a server.')}</span></div>
    </div>
  `;

  const $ = <T extends HTMLElement | HTMLInputElement | HTMLSelectElement | HTMLButtonElement | HTMLCanvasElement | HTMLVideoElement>(selector: string) => el.querySelector<T>(selector)!;
  const toggleBtn = $<HTMLButtonElement>('#vision-toggle');
  const statusText = $<HTMLSpanElement>('#vision-status');
  const fpsBadge = $<HTMLSpanElement>('#vision-fps');
  const backendBadge = $<HTMLSpanElement>('#vision-backend');
  const errorBox = $<HTMLDivElement>('#vision-error');
  const errorText = $<HTMLSpanElement>('#vision-error-text');
  const stage = $<HTMLDivElement>('#vision-stage');
  const videoEl = $<HTMLVideoElement>('#vision-video');
  const canvasEl = $<HTMLCanvasElement>('#vision-canvas');
  const placeholder = $<HTMLDivElement>('#vision-placeholder');
  const loadingEl = $<HTMLDivElement>('#vision-loading');
  const loadingText = $<HTMLSpanElement>('#vision-loading-text');
  const optInputs = Array.from(el.querySelectorAll<HTMLInputElement>('input[data-opt]'));
  const privacySelect = $<HTMLSelectElement>('#vision-privacy');
  const nameInput = $<HTMLInputElement>('#vision-name');
  const enrollBtn = $<HTMLButtonElement>('#vision-enroll');
  const enrollMsg = $<HTMLSpanElement>('#vision-enroll-msg');
  const knownBox = $<HTMLDivElement>('#vision-known');
  const objectsBox = $<HTMLDivElement>('#vision-objects');
  const gesturesBox = $<HTMLDivElement>('#vision-gestures');
  const facesBox = $<HTMLDivElement>('#vision-faces');

  let enrolling = false;
  let enrollMessage: { text: string; error: boolean } | null = null;
  let lastListsKey = '';
  let lastKnownKey = '';

  const renderList = (box: HTMLElement, items: { title: string; sub?: string; tone?: string }[], emptyText: string) => {
    box.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = emptyText;
      box.append(empty);
      return;
    }
    for (const item of items) {
      const row = document.createElement('div');
      row.className = `result-item${item.tone ? ` ${item.tone}` : ''}`;
      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = item.title;
      row.append(title);
      if (item.sub) {
        const sub = document.createElement('div');
        sub.className = 'sub';
        sub.textContent = item.sub;
        row.append(sub);
      }
      box.append(row);
    }
  };

  const sync = () => {
    const state = engine.getState();
    const options = state.options;

    for (const input of optInputs) {
      const key = input.dataset.opt as keyof typeof options;
      input.checked = Boolean(options[key]);
      input.disabled = enrolling;
    }
    if (document.activeElement !== privacySelect) privacySelect.value = options.privacy;
    privacySelect.disabled = enrolling;

    toggleBtn.disabled = state.loading || enrolling;
    toggleBtn.classList.toggle('btn-danger', state.running);
    toggleBtn.classList.toggle('btn-primary', !state.running);
    toggleBtn.querySelector('span:last-child')!.textContent = state.loading
      ? t('Loading …')
      : state.running
        ? t('Stop camera')
        : t('Start camera');

    loadingEl.classList.toggle('hidden', !state.loading);
    loadingText.textContent = state.loadingMessage || t('Models are loading …');
    if (state.loadingMessage && state.loadingMessage !== loadingText.textContent) loadingText.textContent = state.loadingMessage;
    placeholder.classList.toggle('hidden', state.running || state.loading);
    canvasEl.classList.toggle('active', state.running);
    stage.classList.toggle('running', state.running);

    statusText.textContent = state.running
      ? `${t('Camera active')} · ${t('{count} face(s)', { count: state.faces.length })} · ${t('{count} object(s)', { count: state.objects.length })} · ${t('{count} hand(s)', { count: state.gestures.length })}`
      : state.loading
        ? t('Models are loading …')
        : t('Vision: camera off');
    fpsBadge.textContent = `${state.fps} fps`;
    backendBadge.textContent = state.ready ? `MediaPipe ${state.backend.mediapipe} · TFJS ${state.backend.tfjs}` : t('Models not loaded');

    if (state.error) {
      errorBox.classList.remove('hidden');
      errorText.textContent = state.error;
    } else {
      errorBox.classList.add('hidden');
    }

    enrollBtn.disabled = enrolling || !state.running;
    enrollBtn.querySelector('span:last-child')!.textContent = enrolling ? t('Enrolling …') : t('Enroll current face');
    if (enrollMessage) {
      enrollMsg.textContent = enrollMessage.text;
      enrollMsg.style.color = enrollMessage.error ? 'var(--error)' : 'var(--success)';
    } else {
      enrollMsg.textContent = '';
    }

    // Known faces chips
    const knownKey = state.knownFaces.map((f) => `${f.name}:${f.count}`).join('|');
    if (knownKey !== lastKnownKey) {
      lastKnownKey = knownKey;
      knownBox.innerHTML = '';
      if (!state.knownFaces.length) {
        const empty = document.createElement('span');
        empty.className = 'empty';
        empty.textContent = t('No known faces yet.');
        knownBox.append(empty);
      } else {
        for (const known of state.knownFaces) {
          const chip = document.createElement('span');
          chip.className = 'chip';
          const label = document.createElement('span');
          label.textContent = `${known.name} · ${t('{count} example(s)', { count: known.count })}`;
          const remove = document.createElement('button');
          remove.className = 'chip-remove';
          remove.type = 'button';
          remove.title = t('Remove “{name}”', { name: known.name });
          remove.textContent = '×';
          remove.addEventListener('click', () => {
            engine.removeFace(known.name);
            enrollMessage = { text: t('Removed “{name}”.', { name: known.name }), error: false };
            app.notify();
          });
          chip.append(label, remove);
          knownBox.append(chip);
        }
      }
    }

    // Result lists (keyed to avoid DOM churn on fps ticks)
    const listKey = JSON.stringify([
      state.objects.map((o) => [localizedObjectLabel(o.label, o.labelDe), Math.round(o.score * 100)]),
      state.gestures.map((g) => [
        localizedGestureLabel(g.gesture, g.gestureDe),
        localizedHandedness(g.handedness, g.handednessDe),
        Math.round(g.score * 100),
      ]),
      state.faces.map((f) => [
        f.name ?? '',
        f.known,
        localizedExpressionLabel(f.expression, f.expressionDe),
        localizedGazeLabel(f.gaze, f.gazeDe),
        f.distance ? Math.round(f.distance * 100) : null,
      ]),
    ]);
    if (listKey !== lastListsKey) {
      lastListsKey = listKey;
      renderList(
        objectsBox,
        state.objects.map((o) => ({
          title: localizedObjectLabel(o.label, o.labelDe),
          sub: `${Math.round(o.score * 100)} % ${o.labelDe !== o.label ? `· ${o.label}` : ''}`,
        })),
        state.running ? t('No objects detected.') : t('Vision: camera off'),
      );
      renderList(
        gesturesBox,
        state.gestures.map((g) => {
          const hand = localizedHandedness(g.handedness, g.handednessDe);
          return {
            title: localizedGestureLabel(g.gesture, g.gestureDe),
            sub: `${hand ? `${hand} · ` : ''}${Math.round(g.score * 100)} %`,
          };
        }),
        state.running ? t('No hands detected.') : t('Vision: camera off'),
      );
      renderList(
        facesBox,
        state.faces.map((f) => ({
          title: f.known && f.name ? f.name : t('Unknown'),
          sub: [
            localizedExpressionLabel(f.expression, f.expressionDe),
            f.gazeDe ? `${t('Gaze')} ${localizedGazeLabel(f.gaze, f.gazeDe)}` : '',
            f.distance !== null ? `${t('Distance')} ${f.distance.toFixed(2)}` : '',
          ]
            .filter(Boolean)
            .join(' · '),
          tone: f.known ? 'known' : 'unknown',
        })),
        state.running ? t('No faces detected.') : t('Vision: camera off'),
      );
    }
  };

  toggleBtn.addEventListener('click', async () => {
    if (engine.getState().running) {
      engine.stop();
      return;
    }
    enrollMessage = null;
    try {
      await engine.start(videoEl, canvasEl);
    } catch {
      /* error shown in state */
    }
  });

  for (const input of optInputs) {
    input.addEventListener('change', () => {
      const key = input.dataset.opt as 'objects' | 'gestures' | 'faces' | 'expressions' | 'gaze';
      engine.setOptions({ [key]: input.checked });
    });
  }

  privacySelect.addEventListener('change', () => {
    engine.setOptions({ privacy: privacySelect.value as PrivacyMode });
  });

  enrollBtn.addEventListener('click', async () => {
    if (enrolling) return;
    enrolling = true;
    enrollMessage = null;
    app.notify();
    await new Promise((resolve) => window.setTimeout(resolve, 20));
    try {
      const result = engine.enrollFace(nameInput.value);
      if (result.ok) {
        enrollMessage = {
          text: t('Enrolled “{name}” ({count} example(s)).', { name: result.name ?? '', count: result.count ?? 0 }),
          error: false,
        };
        nameInput.value = '';
      } else {
        enrollMessage = { text: result.error ?? t('Enrollment failed.'), error: true };
      }
    } catch (err) {
      enrollMessage = { text: err instanceof Error ? err.message : String(err), error: true };
    } finally {
      enrolling = false;
      app.notify();
    }
  });

  const unsubscribe = app.subscribe(sync);
  sync();
  return {
    el,
    destroy() {
      unsubscribe();
      engine.stop();
    },
  };
}
