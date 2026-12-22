import type { App } from '../app';
import { t } from '../i18n';
import { MicCapture } from '../audio/mic';
import { concatFloat32, resampleLinear } from '../audio/resample';
import { encodeWav } from '../audio/wav';
import { WakeDetector } from '../wake/detector';
import { WAKE_SAMPLE_RATE } from '../wake/features';
import type { WakeModelData } from '../wake/model';
import type { WakeClip, WakeHead } from '../wake/trainer';
import { clipRms, splitBackground, WAKE_MIN_CLIP_RMS } from '../wake/trainer';
import { deleteClips, deleteModelData, loadClips, saveClips } from '../wake/store';
import type { TtsVoice } from '../tts/tts-client';
import { formatClock, icon } from './dom';
import type { View } from './view';

const RECORD_MS = 1600;
const BACKGROUND_MS = 4000;

export interface WakeModelHealth {
  usable: boolean;
  negativesLeaking: boolean;
  positiveRecall: number;
  missedPositives: number;
}

/**
 * A wake model is usable when no negative example crosses the threshold and at
 * least 70% of positive recordings are recognized. One hard positive example
 * should not block the model; it is shown as a model miss instead.
 */
export function evaluateWakeModel(model: WakeModelData | null, stale: boolean): WakeModelHealth {
  if (!model) return { usable: false, negativesLeaking: false, positiveRecall: 0, missedPositives: 0 };
  const threshold = model.threshold;
  const negativesLeaking = model.metrics.maxNegativeScore >= threshold;
  const positiveScores = (model.metrics.clipScores ?? [])
    .filter((entry) => entry.label === 1)
    .map((entry) => entry.score);
  let missedPositives: number;
  let positiveRecall: number;
  if (positiveScores.length) {
    missedPositives = positiveScores.filter((score) => score < threshold).length;
    positiveRecall = (positiveScores.length - missedPositives) / positiveScores.length;
  } else {
    missedPositives = model.metrics.minPositiveScore < threshold ? 1 : 0;
    positiveRecall = missedPositives ? 0 : 1;
  }
  return {
    usable: !stale && !negativesLeaking && positiveRecall >= 0.7,
    negativesLeaking,
    positiveRecall,
    missedPositives,
  };
}

function pickSyntheticVoices(voices: TtsVoice[], limit: number): TtsVoice[] {
  const female = voices.filter((v) => v.gender === 'w');
  const male = voices.filter((v) => v.gender === 'm');
  const other = voices.filter((v) => v.gender === '?');
  const out: TtsVoice[] = [];
  const max = Math.max(female.length, male.length);
  for (let i = 0; i < max && out.length < limit; i++) {
    if (female[i]) out.push(female[i]);
    if (male[i] && out.length < limit) out.push(male[i]);
  }
  for (const v of other) {
    if (out.length >= limit) break;
    out.push(v);
  }
  for (const v of voices) {
    if (out.length >= limit) break;
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

export function createTrainingView(app: App): View {
  const el = document.createElement('div');
  el.className = 'view';
  el.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">${t('Keyword training')}</p>
        <h1>${t('Wake-word training')}</h1>
        <p class="lede">${t('Train your own start and stop words locally in the browser. Record your own examples or generate synthetic positives with the TTS voices – training runs entirely on your device.')}</p>
      </div>
    </header>

    <div class="tabs" role="tablist" aria-label="${t('Keyword head')}">
      <button type="button" data-head="start" class="active">${t('Start word')}</button>
      <button type="button" data-head="stop">${t('Stop word')}</button>
    </div>

    <div class="panel">
      <h2>${icon('training')} ${t('Keyword')}</h2>
      <div class="field" style="max-width: 460px">
        <label for="wake-keyword">${t('Keyword phrase')}</label>
        <input id="wake-keyword" type="text" placeholder="${t('e.g. Hey Hub')}" autocomplete="off" />
        <span class="hint">${t('The Dictation tab uses the same phrase for transcript detection. For a trained model it should be short and clear (2–4 syllables).')}</span>
      </div>
    </div>

    <div class="panel training-guide mt-16">
      <h2>${icon('alert')} ${t('How to train – in 4 steps')}</h2>
      <ol class="guide-list">
        <li><strong>${t('Positive (keyword spoken):')}</strong> ${t('Say your keyword (e.g. “Otto”) 5–10 times with “Record positive (1.6 s)”. Variation helps: closer/farther, normal/quieter. “TTS positive examples” adds 4 other voices – together is ideal.')}</li>
        <li><strong>${t('Negative (keyword NOT spoken):')}</strong> ${t('Record 5–10 times with “Record negative (1.6 s)” other words or sentences that do not contain your keyword – e.g. “Hello”, “Danke”, “Window”, “I am …”. Also record 2–3 times “Record background (4 s)”: room noise, music/TV or silence. This teaches the model what is not the keyword.')}</li>
        <li><strong>${t('Train:')}</strong> ${t('Click “Train model”. The Scores line matters: the negative value must be clearly below the threshold and the positive value clearly above. If a ⚠ warning appears, a negative recording is probably mixed up (e.g. keyword spoken) – record more other words/background and retrain.')}</li>
        <li><strong>${t('Test and activate:')}</strong> ${t('Click “Start microphone test”: the keyword must trigger; silence, room noise and other sentences must not. Then click “Use wake-word model in dictation” – only then is the model active in the Dictation tab.')}</li>
      </ol>
      <p class="inline-note mt-8">${t('The app technically allows 2 positive + 2 negative examples, but that is not enough for reliable detection. More and more varied examples are better. Short words are easily confused with similar words – if it fails, train a longer phrase like “Hey Otto”. Transcript mode does not use the trained model.')}</p>
    </div>

    <div class="training-grid mt-16">
      <div class="panel">
        <h2>${icon('mic')} ${t('Examples')}</h2>
        <h3 style="margin-top:4px">${t('Positive (keyword spoken)')}</h3>
        <div class="sample-stats" id="pos-stats"></div>
        <div class="sample-row">
          <button id="rec-pos" class="btn">${icon('mic')}<span>${t('Record positive (1.6 s)')}</span></button>
          <button id="synth-pos" class="btn">${icon('speaker')}<span>${t('TTS positive examples')}</span></button>
        </div>
        <h3>${t('Negative (background / other words)')}</h3>
        <div class="sample-stats" id="neg-stats"></div>
        <div class="sample-row">
          <button id="rec-bg" class="btn">${icon('mic')}<span>${t('Record background (4 s)')}</span></button>
          <button id="rec-neg" class="btn">${icon('mic')}<span>${t('Record negative (1.6 s)')}</span></button>
        </div>
        <div id="sample-advice" class="alert alert-warn mt-8 hidden">${icon('alert')}<span></span></div>
        <div id="record-status" class="progress hidden">
          <div class="progress-bar"><div id="record-fill"></div></div>
          <span class="progress-label" id="record-label"></span>
        </div>
        <div class="actions">
          <button id="clear-clips" class="btn btn-danger btn-sm">${icon('trash')}<span>${t('Delete all examples')}</span></button>
          <button id="reset-all" class="btn btn-danger btn-sm">${icon('trash')}<span>${t('Reset examples + model')}</span></button>
        </div>
        <div id="train-error" class="alert alert-error mt-12 hidden">${icon('alert')}<span></span></div>
        <div id="train-msg" class="alert alert-success mt-12 hidden">${icon('check')}<span></span></div>
      </div>

      <div class="panel">
        <h2>${icon('training')} ${t('Train & test')}</h2>
        <div class="row-gap">
          <button id="train-btn" class="btn btn-primary">${icon('training')}<span>${t('Train model')}</span></button>
          <button id="delete-model" class="btn btn-danger btn-sm hidden">${icon('trash')}<span>${t('Delete model')}</span></button>
        </div>
        <p class="inline-note mt-8">${t('Small MLP (640 log-mel features → 24 hidden → 1) with Adam training and augmentation (gain, noise, time offset). Model and examples stay local in IndexedDB.')}</p>
        <div id="training-readiness" class="alert mt-12"></div>
        <div id="clip-panel" class="clip-panel mt-12">
          <h3 id="clip-summary">${t('Inspect & fix examples')}</h3>
          <p class="inline-note mt-4" id="clip-guide"></p>
          <label class="row-gap small mt-8" style="cursor:pointer">
            <input type="checkbox" id="clip-only-flagged" />
            <span>${t('Show only flagged recordings')}</span>
          </label>
          <div id="clip-list" class="clip-list"></div>
        </div>
        <div id="model-box"></div>
        <h3>${t('Live test')}</h3>
        <div class="row-gap">
          <button id="test-btn" class="btn">${icon('mic')}<span>${t('Start microphone test')}</span></button>
          <span class="status-text" id="test-status"></span>
        </div>
        <div class="live-score" id="live-score">
          <div class="score-bar"><div id="live-fill"></div><div class="threshold-mark" id="threshold-mark" style="left:50%"></div></div>
          <span class="score-val" id="live-val">0.00</span>
        </div>
        <div class="input-level-row mt-8">
          <span class="status-text">${t('Microphone level')}</span>
          <strong id="input-level" class="input-level-value">–</strong>
        </div>
        <div class="alert alert-info mt-12">${icon('alert')}<span>${t('The live test opens the microphone for this tab. Training alone changes nothing: in the Dictation tab, Start detection must be set to Wake-word model (trained) – the button above sets that. Transcript mode does not use the trained model.')}</span></div>
      </div>
    </div>
  `;

  const $ = <T extends HTMLElement | HTMLInputElement | HTMLButtonElement | HTMLDivElement | HTMLSpanElement>(selector: string) => el.querySelector<T>(selector)!;
  const tabButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('#head-tabs button, .tabs [data-head]'));
  const keywordInput = $<HTMLInputElement>('#wake-keyword');
  const posStats = $<HTMLDivElement>('#pos-stats');
  const negStats = $<HTMLDivElement>('#neg-stats');
  const sampleAdvice = $<HTMLDivElement>('#sample-advice');
  const recPosBtn = $<HTMLButtonElement>('#rec-pos');
  const synthPosBtn = $<HTMLButtonElement>('#synth-pos');
  const recBgBtn = $<HTMLButtonElement>('#rec-bg');
  const recNegBtn = $<HTMLButtonElement>('#rec-neg');
  const clearBtn = $<HTMLButtonElement>('#clear-clips');
  const resetAllBtn = $<HTMLButtonElement>('#reset-all');
  const recordStatus = $<HTMLDivElement>('#record-status');
  const recordFill = $<HTMLDivElement>('#record-fill');
  const recordLabel = $<HTMLSpanElement>('#record-label');
  const clipSummary = $<HTMLElement>('#clip-summary');
  const clipList = $<HTMLDivElement>('#clip-list');
  const clipGuide = $<HTMLParagraphElement>('#clip-guide');
  const clipOnlyFlagged = $<HTMLInputElement>('#clip-only-flagged');
  const readinessBox = $<HTMLDivElement>('#training-readiness');
  const trainErrorBox = $<HTMLDivElement>('#train-error');
  const trainErrorText = trainErrorBox.querySelector('span:last-child')!;
  const trainMsgBox = $<HTMLDivElement>('#train-msg');
  const trainMsgText = trainMsgBox.querySelector('span:last-child')!;
  const trainBtn = $<HTMLButtonElement>('#train-btn');
  const deleteModelBtn = $<HTMLButtonElement>('#delete-model');
  const modelBox = $<HTMLDivElement>('#model-box');
  const testBtn = $<HTMLButtonElement>('#test-btn');
  const testStatus = $<HTMLSpanElement>('#test-status');
  const liveScoreEl = $<HTMLDivElement>('#live-score');
  const liveFill = $<HTMLDivElement>('#live-fill');
  const thresholdMark = $<HTMLDivElement>('#threshold-mark');
  const liveVal = $<HTMLSpanElement>('#live-val');
  const inputLevel = $<HTMLElement>('#input-level');

  let activeHead: WakeHead = 'start';
  const clips: Record<WakeHead, WakeClip[]> = { start: [], stop: [] };
  let recording = false;
  let training = false;
  let synthBusy = false;
  let busyLabel: string | null = null;
  let busyProgress = 0;
  let errorMessage = '';
  let message = '';
  let lastModelKey = '';
  let lastHeadRenderKey = '';
  let lastClipKey = '';
  let diagWrong = 0;
  let diagQuiet = 0;
  let onlyFlagged = false;
  let currentAudio: HTMLAudioElement | null = null;
  let currentAudioUrl = '';

  // Live test state
  let liveMic: MicCapture | null = null;
  let liveTest = false;
  let liveScore = 0;
  let triggerFlashTimer = 0;

  const keywordFor = (head: WakeHead): string => (head === 'start' ? app.settings.startKeyword : app.settings.stopKeyword);
  const busy = () => recording || training || synthBusy;

  function stopClipPlayback(): void {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = '';
    }
  }

  function modelIsStale(model: WakeModelData | null, list: WakeClip[]): boolean {
    if (!model || !list.length) return false;
    if (model.trainedClipIds?.length) {
      if (model.trainedClipIds.length !== list.length) return true;
      const trained = new Set(model.trainedClipIds);
      return list.some((clip) => !trained.has(clip.id));
    }
    return list.some((clip) => clip.createdAt > model.trainedAt);
  }

  function playClip(clip: WakeClip): void {
    stopClipPlayback();
    const wav = encodeWav(clip.samples, WAKE_SAMPLE_RATE);
    const copy = wav.slice();
    currentAudioUrl = URL.createObjectURL(new Blob([copy], { type: 'audio/wav' }));
    const audio = new Audio(currentAudioUrl);
    currentAudio = audio;
    audio.onended = stopClipPlayback;
    void audio.play().catch((err: unknown) => {
      errorMessage = t('Playback failed: {error}', { error: err instanceof Error ? err.message : String(err) });
      app.notify();
    });
  }

  function renderClipList(list: WakeClip[], model: WakeModelData | null, stale: boolean): void {
    diagWrong = 0;
    diagQuiet = 0;
    const hasClipScores = Array.isArray(model?.metrics.clipScores);
    const clipScoreById = new Map((model?.metrics.clipScores ?? []).map((entry) => [entry.id, entry.score]));
    const items = list.map((clip) => {
      const level = clipRms(clip.samples);
      const quiet = clip.source !== 'background' && level < WAKE_MIN_CLIP_RMS;
      let score: number | null = null;
      if (model && !quiet) {
        if (clipScoreById.has(clip.id)) {
          score = clipScoreById.get(clip.id)!;
        } else if (!hasClipScores) {
          // Older models do not carry per-clip scores; approximate by scoring the clip.
          try {
            score = app.scoreWakeAudio(activeHead, clip.samples);
          } catch {
            score = null;
          }
        }
      }
      const isPositive = clip.label === 1;
      const kind = isPositive ? t('Positive') : clip.source === 'background' ? t('Background') : t('Negative');
      const wrong = score !== null && model !== null && (isPositive ? score < model.threshold : score >= model.threshold);
      return { clip, level, quiet, score, isPositive, kind, wrong };
    });
    diagWrong = items.filter((item) => item.wrong).length;
    diagQuiet = items.filter((item) => item.quiet).length;
    // Stable chronological order: deleting/retraining must never make rows jump.
    items.sort((a, b) => a.clip.createdAt - b.clip.createdAt);
    const keyword = keywordFor(activeHead).trim() || model?.keyword || t('Keyword');
    clipGuide.textContent = t(
      'Good examples are independent of the model score: Positive = you clearly hear “{keyword}” (listen to TTS first; some voices mispronounce it). Negative = a clearly different word/sentence (e.g. “Danke”, “Window”, “Weather”, “one two three”; no “{keyword}” and no similar-sounding word like “Auto”/“Photo”). Background = 4 s room noise without speech. The score is only a model prediction and changes after every training run – only delete recordings that are too quiet or acoustically do not match the label, not because of the score.',
      { keyword },
    );
    const summaryParts = [t('Examples ({count})', { count: list.length })];
    if (diagQuiet) summaryParts.push(t('{count} too quiet', { count: diagQuiet }));
    if (diagWrong) {
      summaryParts.push(
        diagWrong === 1 ? t('{count} model mismatch', { count: diagWrong }) : t('{count} model mismatches', { count: diagWrong }),
      );
    }
    clipSummary.textContent = summaryParts.join(' · ');
    clipList.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = t('No examples recorded yet.');
      clipList.append(empty);
      return;
    }
    const visibleItems = onlyFlagged ? items.filter((item) => item.wrong || item.quiet) : items;
    if (stale && model) {
      const note = document.createElement('p');
      note.className = 'inline-note';
      note.textContent = t('Scores below are from the model trained at {time} (outdated – retrain after changing examples).', {
        time: formatClock(model.trainedAt),
      });
      clipList.append(note);
    }
    const modelUsable = evaluateWakeModel(model, stale).usable;
    if (model) {
      const note = document.createElement('p');
      note.className = 'inline-note';
      note.textContent = modelUsable
        ? t('Model hints below: score = model output (0–1), not a transcription. “Above threshold” only means the model classifies this window as the keyword – not automatically that the keyword is really in the audio.')
        : t('Model hints below: score = model output (0–1), not a transcription. With an unusable model (overlapping scores) the score says nothing about the audio content; which recording is flagged can change after every training run.');
      clipList.append(note);
    }
    if (!visibleItems.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = t('No flagged recordings.');
      clipList.append(empty);
      return;
    }
    for (const item of visibleItems) {
      const { clip, level, quiet, score, isPositive, kind, wrong } = item;
      const row = document.createElement('div');
      row.className = `clip-row${wrong || quiet ? ' suspicious' : ''}`;

      const info = document.createElement('div');
      info.className = 'clip-info';
      const title = document.createElement('div');
      title.className = 'clip-title';
      const pill = document.createElement('span');
      pill.className = `pill${isPositive ? ' pos' : ''}`;
      pill.textContent = kind;
      const meta = document.createElement('span');
      meta.className = 'clip-meta';
      const seconds = (clip.samples.length / WAKE_SAMPLE_RATE).toFixed(1);
      const sourceLabel =
        clip.source === 'tts'
          ? clip.voice
            ? `TTS (${clip.voice})`
            : 'TTS'
          : t('Microphone');
      meta.textContent = `${sourceLabel} · ${seconds} s · ${formatClock(clip.createdAt)} · ${t('Level')} ${level.toFixed(4)}`;
      title.append(pill, meta);

      const status = document.createElement('div');
      status.className = 'clip-status';
      if (quiet) {
        status.textContent = t('Too quiet / almost silent – not used for training. Delete or record again.');
      } else if (score !== null && model) {
        const scoreText = t('Model output {score} (threshold {threshold})', {
          score: score.toFixed(2),
          threshold: model.threshold.toFixed(2),
        });
        if (wrong) {
          status.textContent = isPositive
            ? t('Model prediction: does not recognize the keyword here ({score}). This is not proof of content – judge by ear whether “{keyword}” was said.', {
                score: scoreText,
                keyword: model.keyword,
              })
            : t('Model prediction: would trigger falsely here ({score}). This does not mean “{keyword}” is in the audio – ', {
                score: scoreText,
                keyword: model.keyword,
              }) +
              (modelUsable
                ? t('listen: does the content really match “Negative”?')
                : t('the model does not separate the examples cleanly (scores overlap); this warning is not a reason to delete the recording.'));
        } else {
          status.textContent = scoreText;
        }
      } else if (model) {
        status.textContent = t('Not in the model yet – retrain after changes.');
      } else {
        status.textContent = t('No model trained yet.');
      }
      info.append(title, status);

      const buttons = document.createElement('div');
      buttons.className = 'clip-actions';
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn btn-sm';
      playBtn.innerHTML = `${icon('play')}<span>${t('Play')}</span>`;
      playBtn.addEventListener('click', () => playClip(clip));
      if (clip.source === 'mic') {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-sm';
        toggleBtn.textContent = isPositive ? `→ ${t('Negative')}` : `→ ${t('Positive')}`;
        toggleBtn.title = isPositive
          ? t('Mark this example as a negative example (NOT the keyword)')
          : t('Mark this example as a positive example (keyword)');
        toggleBtn.addEventListener('click', async () => {
          stopClipPlayback();
          clip.label = clip.label === 1 ? 0 : 1;
          try {
            await saveClips(activeHead, clips[activeHead]);
          } catch {
            /* ignore storage error; UI already updated */
          }
          message = t('Example relabeled – please retrain.');
          errorMessage = '';
          lastClipKey = '';
          lastModelKey = '';
          lastHeadRenderKey = '';
          app.notify();
        });
        buttons.append(toggleBtn);
      }
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-sm btn-danger';
      deleteBtn.innerHTML = `${icon('trash')}<span>${t('Delete')}</span>`;
      deleteBtn.addEventListener('click', async () => {
        stopClipPlayback();
        const target = clips[activeHead];
        const idx = target.findIndex((clip2) => clip2.id === clip.id);
        if (idx >= 0) target.splice(idx, 1);
        try {
          await saveClips(activeHead, target);
        } catch {
          /* ignore storage error; UI already updated */
        }
        message = t('Example deleted – please retrain.');
        errorMessage = '';
        lastClipKey = '';
        lastModelKey = '';
        lastHeadRenderKey = '';
        app.notify();
      });
      buttons.append(playBtn, deleteBtn);

      row.append(info, buttons);
      clipList.append(row);
    }
  }

  function stopLiveTest(): void {
    if (liveMic) void liveMic.stop();
    liveMic = null;
    liveTest = false;
    liveScore = 0;
    window.clearTimeout(triggerFlashTimer);
    liveScoreEl.classList.remove('triggered');
    liveVal.textContent = '0.00';
    liveFill.style.width = '0%';
    setInputLevel(null);
    testStatus.textContent = '';
  }

  function setInputLevel(samples: Float32Array | null): void {
    if (!samples?.length) {
      inputLevel.textContent = '–';
      inputLevel.className = 'input-level-value';
      return;
    }
    const db = 20 * Math.log10(Math.max(1e-6, clipRms(samples)));
    inputLevel.textContent = `${db.toFixed(0)} dBFS`;
    inputLevel.className = `input-level-value${db < -60 ? ' low' : db > -18 ? ' high' : ''}`;
  }

  function updateLiveDom(): void {
    liveFill.style.width = `${Math.min(100, Math.max(0, liveScore * 100)).toFixed(0)}%`;
    if (!liveScoreEl.classList.contains('triggered')) liveVal.textContent = liveScore.toFixed(2);
  }

  async function recordAudio(durationMs: number, label: string): Promise<Float32Array> {
    if (recording) throw new Error(t('A recording is already running.'));
    stopLiveTest();
    recording = true;
    busyLabel = label;
    busyProgress = 0;
    errorMessage = '';
    message = '';
    app.notify();
    const mic = new MicCapture();
    const parts: Float32Array[] = [];
    let length = 0;
    const target = Math.floor((durationMs / 1000) * WAKE_SAMPLE_RATE);
    let timer = 0;
    let guard = 0;
    try {
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const finish = (err?: unknown) => {
          if (settled) return;
          settled = true;
          window.clearInterval(timer);
          window.clearTimeout(guard);
          void mic.stop().finally(() => {
            if (err) reject(err instanceof Error ? err : new Error(String(err)));
            else resolve();
          });
        };
        mic.onChunk = (chunk) => {
          parts.push(chunk);
          length += chunk.length;
          busyProgress = Math.min(1, length / target);
          recordFill.style.width = `${(busyProgress * 100).toFixed(0)}%`;
          setInputLevel(chunk);
          const remaining = Math.max(0, (target - length) / WAKE_SAMPLE_RATE);
          recordLabel.textContent = `${label} – noch ${remaining.toFixed(1)} s`;
          if (length >= target) finish();
        };
        mic.onState = (state, detail) => {
          if (state === 'error') finish(new Error(detail ?? 'Mikrofonfehler.'));
        };
        timer = window.setInterval(() => {
          if (length >= target) finish();
        }, 25);
        guard = window.setTimeout(() => finish(new Error(t('Recording timed out.'))), durationMs + 4000);
        mic.start().catch((err) => finish(err));
      });
      const all = concatFloat32(parts);
      return all.slice(0, Math.min(all.length, target));
    } finally {
      recording = false;
      busyLabel = null;
      busyProgress = 0;
      setInputLevel(null);
      app.notify();
    }
  }

  async function addClip(clip: WakeClip): Promise<void> {
    clips[activeHead].push(clip);
    await saveClips(activeHead, clips[activeHead]);
  }

  function setError(text: string): void {
    errorMessage = text;
    message = '';
    app.notify();
  }

  const sync = () => {
    const headKeyword = keywordFor(activeHead);
    if (document.activeElement !== keywordInput) keywordInput.value = headKeyword;
    keywordInput.placeholder = activeHead === 'start' ? t('e.g. Hey Hub') : t('e.g. Stop dictation');

    // Header/tab state (changes only when switching head or model availability).
    const headRenderKey = `${activeHead}|${busy()}|${errorMessage}|${message}|${app.wakeModelData.start?.trainedAt ?? 0}|${app.wakeModelData.stop?.trainedAt ?? 0}`;
    if (headRenderKey !== lastHeadRenderKey) {
      lastHeadRenderKey = headRenderKey;
      for (const button of tabButtons) {
        const isActive = button.dataset.head === activeHead;
        button.classList.toggle('active', isActive);
        const model = app.wakeModelData[button.dataset.head as WakeHead];
        const original = button.dataset.label ?? button.textContent ?? '';
        button.dataset.label = original.replace(/\s[✓•]$/, '');
        button.textContent = `${button.dataset.label}${model ? ' ✓' : ''}`;
      }
    }

    // Sample stats for active head
    const list = clips[activeHead];
    const pos = list.filter((c) => c.label === 1);
    const neg = list.filter((c) => c.label === 0);
    const modelData = app.wakeModelData[activeHead];
    const stale = modelIsStale(modelData, list);
    const clipSignature = list.map((c) => `${c.id}:${c.createdAt}`).join('|');
    const quietClips = list.filter((c) => c.source !== 'background' && clipRms(c.samples) < WAKE_MIN_CLIP_RMS);
    const posMic = pos.filter((c) => c.source === 'mic').length;
    const posTts = pos.filter((c) => c.source === 'tts').length;
    const negBg = neg.filter((c) => c.source === 'background').length;
    const posText = `${t('{count} positive', { count: pos.length })} (${t('{count} recording(s)', { count: posMic })}${posTts ? `, ${t('{count} synthetic', { count: posTts })}` : ''})`;
    const negText = `${t('{count} negative', { count: neg.length })} (${t('{count} background', { count: negBg })})`;
    if (posStats.dataset.text !== posText) {
      posStats.dataset.text = posText;
      posStats.innerHTML = `<span class="pill">${posText}</span>`;
    }
    if (negStats.dataset.text !== negText) {
      negStats.dataset.text = negText;
      negStats.innerHTML = `<span class="pill">${negText}</span>`;
    }
    const advice: string[] = [];
    const negWords = neg.length - negBg;
    if (negBg < 2) advice.push(t('{count}/2 background recordings (record 2–3 × 4 s of room noise)', { count: negBg }));
    if (negWords < 5) {
      advice.push(
        t('{count}/5 negative examples with clearly different words/sentences (e.g. “Danke”, “Window”, “Weather” – never the keyword and no similar-sounding words)', {
          count: negWords,
        }),
      );
    }
    if (pos.length < 5) {
      advice.push(t('{count}/5 positive examples (say the keyword or generate TTS examples)', { count: pos.length }));
    }
    if (quietClips.length) {
      advice.push(
        quietClips.length === 1
          ? t('1 recording is too quiet (almost silent – record again or delete)')
          : t('{count} recordings are too quiet (almost silent – record again or delete)', { count: quietClips.length }),
      );
    }
    sampleAdvice.classList.toggle('hidden', advice.length === 0);
    if (advice.length) sampleAdvice.querySelector('span:last-child')!.textContent = t('Recommendation: {items}.', { items: advice.join(' · ') });

    // Buttons
    recPosBtn.disabled = busy();
    recNegBtn.disabled = busy();
    recBgBtn.disabled = busy();
    synthPosBtn.disabled = busy() || !app.ttsReady;
    clearBtn.disabled = busy() || !list.length;
    resetAllBtn.disabled = busy() || (!list.length && !modelData);
    trainBtn.disabled = busy() || pos.length < 2 || neg.length < 2;
    trainBtn.querySelector('span:last-child')!.textContent = training ? t('Training …') : t('Train model');
    deleteModelBtn.classList.toggle('hidden', !modelData);
    deleteModelBtn.disabled = busy();

    // Recording/synthesis progress
    if (busyLabel) {
      recordStatus.classList.remove('hidden');
      recordFill.style.width = `${Math.round(busyProgress * 100)}%`;
      recordLabel.textContent = busyLabel;
    } else {
      recordStatus.classList.add('hidden');
    }

    // Messages
    trainErrorBox.classList.toggle('hidden', !errorMessage);
    trainErrorText.textContent = errorMessage;
    trainMsgBox.classList.toggle('hidden', !message);
    trainMsgText.textContent = message;

    // Clip inspector first: readiness uses its problem counts.
    const clipKey = `${activeHead}|${modelData?.trainedAt ?? 0}|${clipSignature}`;
    if (clipKey !== lastClipKey) {
      lastClipKey = clipKey;
      renderClipList(list, modelData, stale);
    }

    // Readiness summary: tells the user clearly whether training is "done".
    const health = evaluateWakeModel(modelData, stale);
    const missing: string[] = [];
    if (pos.length < 5) missing.push(t('{count}/5 positive examples', { count: pos.length }));
    if (negWords < 5) missing.push(t('{count}/5 negative examples with other words', { count: negWords }));
    if (negBg < 2) missing.push(t('{count}/2 background recordings', { count: negBg }));
    if (quietClips.length) {
      missing.push(
        quietClips.length === 1
          ? t('1 too quiet / almost silent recording')
          : t('{count} too quiet / almost silent recordings', { count: quietClips.length }),
      );
    }
    let readinessLevel: 'info' | 'warn' | 'success' = 'info';
    let readinessText: string;
    if (!modelData) {
      readinessText = t('Not ready yet – record examples and click “Train model”.');
    } else if (stale) {
      readinessText = t('Not ready yet – examples changed since training at {time}. Click “Train model”.', {
        time: formatClock(modelData.trainedAt),
      });
      readinessLevel = 'warn';
    } else if (!health.usable) {
      const problems: string[] = [];
      if (diagQuiet) problems.push(t('{count} too quiet', { count: diagQuiet }));
      if (health.missedPositives) {
        problems.push(
          health.missedPositives === 1
            ? t('1 positive example below threshold')
            : t('{count} positive examples below threshold', { count: health.missedPositives }),
        );
      }
      const reason = health.negativesLeaking
        ? t('at least one negative example triggers (scores overlap)')
        : t('the model recognizes only {percent} % of positive recordings', {
            percent: Math.round(health.positiveRecall * 100),
          });
      readinessText =
        t('Not ready yet – the model does not separate examples cleanly: {reason}', { reason }) +
        (problems.length ? ` (${problems.join(', ')})` : '') +
        t('. If the recordings match the labels, record more/better examples or retrain with different examples; scores are not proof of content.');
      readinessLevel = 'warn';
    } else if (missing.length) {
      readinessText = t('Model usable – recommendation for more stable detection: {items}.', { items: missing.join(' · ') });
      readinessLevel = 'warn';
    } else {
      readinessText = t('Done – the model is current and separates the examples. Run the live test below and activate it in Dictation.');
      readinessLevel = 'success';
    }
    readinessBox.className = `alert mt-12 alert-${readinessLevel}`;
    readinessBox.innerHTML = `${icon(readinessLevel === 'success' ? 'check' : 'alert')}<span></span>`;
    readinessBox.querySelector('span:last-child')!.textContent = readinessText;

    // Model box
    const modelKey = modelData
      ? `${activeHead}|${modelData.trainedAt}|${modelData.keyword}|${modelData.threshold}|${modelData.metrics.samples}|${modelData.metrics.maxNegativeScore}|${modelData.metrics.minPositiveScore}|${clipSignature}|${stale}`
      : `${activeHead}:none:${clipSignature}`;
    if (modelKey !== lastModelKey) {
      lastModelKey = modelKey;
      modelBox.innerHTML = '';
      if (modelData) {
        if (stale) {
          const staleWarn = document.createElement('div');
          staleWarn.className = 'alert alert-warn mt-8';
          staleWarn.innerHTML = icon('alert');
          const span = document.createElement('span');
          span.textContent = t(
            'Outdated: examples changed after training at {time}. All numbers and scores below describe the old model – please click “Train model”.',
            { time: formatClock(modelData.trainedAt) },
          );
          staleWarn.append(span);
          modelBox.append(staleWarn);
        }
        const metrics = modelData.metrics;
        const grid = document.createElement('div');
        grid.className = 'metrics-box';
        const metric = (k: string, v: string) => {
          const div = document.createElement('div');
          div.className = 'metric';
          const kk = document.createElement('div');
          kk.className = 'k';
          kk.textContent = k;
          const vv = document.createElement('div');
          vv.className = 'v';
          vv.textContent = v;
          div.append(kk, vv);
          grid.append(div);
        };
        const negativesLeaking = health.negativesLeaking;
        metric(t('Threshold'), modelData.threshold.toFixed(3));
        metric(t('Validation accuracy'), `${Math.round(metrics.valAccuracy * 100)} %`);
        metric(t('Examples'), `${metrics.positives} pos · ${metrics.negatives} neg`);
        metric(
          t('Scores'),
          `pos ≥ ${metrics.minPositiveScore.toFixed(3)} · neg ≤ ${metrics.maxNegativeScore.toFixed(3)}${negativesLeaking ? ' ⚠' : ''}`,
        );
        modelBox.append(grid);
        const meta = document.createElement('p');
        meta.className = 'inline-note mt-8';
        meta.textContent = t(
          'Keyword “{keyword}” · trained {time}{stale} · trained on {samples} augmented samples · loss {loss}',
          {
            keyword: modelData.keyword,
            time: formatClock(modelData.trainedAt),
            stale: stale ? t(' (OUTDATED)') : '',
            samples: metrics.samples,
            loss: metrics.finalLoss.toFixed(3),
          },
        );
        modelBox.append(meta);
        const legend = document.createElement('p');
        legend.className = 'inline-note mt-8';
        legend.textContent = t(
          'Threshold = from this score a 1 s window counts as keyword (checked every 100 ms, 2 hits in a row). Scores show the lowest positive and highest negative score; ideally negative is far below the threshold and positive far above. Validation accuracy is only the hit rate on the held-out part of the examples.',
        );
        modelBox.append(legend);
        if (negativesLeaking) {
          const warn = document.createElement('div');
          warn.className = 'alert alert-warn mt-8';
          warn.innerHTML = icon('alert');
          const span = document.createElement('span');
          const overlap = metrics.maxNegativeScore >= metrics.minPositiveScore;
          span.textContent = t(
            'Warning{stale}: the highest negative score ({neg}) is above the threshold ({threshold}){overlap}. The model would falsely trigger on at least one negative example – that does not mean the keyword is really audible there. Scores overlap, the threshold ({threshold}) is unreliable; the model is not usable and live test/activation are locked. Check too-quiet recordings first and listen to TTS/flagged recordings; yellow model hints are not proof of content. Remove acoustically wrong examples (e.g. TTS saying a similar word instead of the keyword) and retrain.',
            {
              stale: stale ? ` (${t('training state {time}', { time: formatClock(modelData.trainedAt) })})` : '',
              neg: metrics.maxNegativeScore.toFixed(2),
              threshold: modelData.threshold.toFixed(2),
              overlap: overlap ? t(' and reaches the positive range') : '',
            },
          );
          warn.append(span);
          modelBox.append(warn);
        }
        const useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className = 'btn btn-primary btn-sm mt-8 btn-wrap';
        useBtn.disabled = !health.usable;
        if (stale) useBtn.title = t('Examples changed after training – retrain first.');
        else if (!health.usable) useBtn.title = t('Model does not separate examples – fix examples and retrain first.');
        useBtn.innerHTML = `${icon('mic')}<span>${activeHead === 'start' ? t('Use wake-word model in dictation') : t('Go to Dictation tab')}</span>`;
        useBtn.addEventListener('click', () => {
          if (activeHead === 'start') app.updateSettings({ wakeMode: 'model' });
          location.hash = '#/dictation';
        });
        modelBox.append(useBtn);
      } else {
        const empty = document.createElement('p');
        empty.className = 'empty';
        empty.textContent = t('No model trained for this keyword yet. Record at least 2 positive and 2 negative examples and train.');
        modelBox.append(empty);
      }
    }

    // Live test
    thresholdMark.style.left = `${modelData ? Math.min(100, modelData.threshold * 100) : 50}%`;
    const activeModelUsable = health.usable;
    testBtn.disabled = busy() || !modelData || stale || !activeModelUsable;
    testBtn.querySelector('span:last-child')!.textContent = liveTest ? t('Stop microphone test') : t('Start microphone test');
    if (liveTest) testStatus.textContent = t('Live test running – say the keyword.');
    else if (!modelData) testStatus.textContent = t('Train a model first.');
    else if (stale) testStatus.textContent = t('Model outdated – retrain first.');
    else if (!activeModelUsable) {
      testStatus.textContent = health.negativesLeaking
        ? t('Model not usable (at least one negative example triggers) – fix examples and retrain first.')
        : t('Model recognizes only {percent} % of positive recordings – record more positives and retrain.', {
            percent: Math.round(health.positiveRecall * 100),
          });
    } else {
      testStatus.textContent = health.missedPositives
        ? health.missedPositives === 1
          ? t('Ready for the test (1 positive example is not recognized by the model).')
          : t('Ready for the test ({count} positive examples are not recognized by the model).', {
              count: health.missedPositives,
            })
        : t('Ready for the test.');
    }
  };

  // ----- Events -----
  for (const button of tabButtons) {
    button.addEventListener('click', () => {
      const head = button.dataset.head as WakeHead;
      if (head === activeHead) return;
      stopLiveTest();
      stopClipPlayback();
      activeHead = head;
      errorMessage = '';
      message = '';
      lastHeadRenderKey = '';
      lastModelKey = '';
      lastClipKey = '';
      testStatus.textContent = '';
      app.notify();
    });
  }

  keywordInput.addEventListener('input', () => {
    if (activeHead === 'start') app.updateSettings({ startKeyword: keywordInput.value });
    else app.updateSettings({ stopKeyword: keywordInput.value });
  });

  recPosBtn.addEventListener('click', async () => {
    try {
      const audio = await recordAudio(RECORD_MS, t('Recording positive example – say the keyword now …'));
      const level = clipRms(audio);
      if (level < WAKE_MIN_CLIP_RMS) {
        throw new Error(
          t('Recording is too quiet (level {level}) and was not saved. Check the microphone and record again.', {
            level: level.toFixed(4),
          }),
        );
      }
      await addClip({ id: `mic-${Date.now()}`, label: 1, source: 'mic', samples: audio, createdAt: Date.now() });
      message = t('Positive example added – retrain after changing examples.');
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    }
    app.notify();
  });

  recNegBtn.addEventListener('click', async () => {
    try {
      const audio = await recordAudio(RECORD_MS, t('Recording negative example – say something different …'));
      const level = clipRms(audio);
      if (level < WAKE_MIN_CLIP_RMS) {
        throw new Error(
          t('Recording is too quiet (level {level}) and was not saved. Check the microphone and record again.', {
            level: level.toFixed(4),
          }),
        );
      }
      await addClip({ id: `mic-${Date.now()}`, label: 0, source: 'mic', samples: audio, createdAt: Date.now() });
      message = t('Negative example added – retrain after changing examples.');
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    }
    app.notify();
  });

  recBgBtn.addEventListener('click', async () => {
    try {
      const audio = await recordAudio(BACKGROUND_MS, t('Recording background – stay quiet, let room noise run …'));
      const parts = splitBackground(audio);
      for (const part of parts) clips[activeHead].push(part);
      await saveClips(activeHead, clips[activeHead]);
      message = t('{count} background negative examples added – retrain after changing examples.', { count: parts.length });
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    }
    app.notify();
  });

  synthPosBtn.addEventListener('click', async () => {
    if (synthBusy) return;
    const head = activeHead;
    const keyword = keywordFor(head).trim();
    if (!keyword) {
      setError(t('Please enter a keyword phrase first.'));
      return;
    }
    stopLiveTest();
    synthBusy = true;
    errorMessage = '';
    message = '';
    app.notify();
    const language = app.settings.language;
    try {
      const manifest = await app.tts.init();
      app.ttsReady = true;
      const preferred = language === 'de' ? 'kale' : 'kale-fresh-en';
      const candidates = [preferred, 'voca64', 'kale', 'kale-fresh-en'].filter(
        (family, index, arr) => manifest.models[family]?.languages.includes(language) && arr.indexOf(family) === index,
      );
      const family = candidates[0];
      if (!family) throw new Error(t('No TTS model available for language {language}.', { language }));
      const voices = pickSyntheticVoices(app.tts.voices({ language, model: family }), 4);
      if (!voices.length) throw new Error(t('No matching TTS voice found.'));
      for (let i = 0; i < voices.length; i++) {
        const voice = voices[i];
        busyLabel = `TTS-Positivbeispiel ${i + 1}/${voices.length} · ${voice.label} …`;
        busyProgress = i / voices.length;
        app.notify();
        const result = await app.synthesizeTts({ text: keyword, family, voice: voice.id, language, speed: 1 });
        const samples16k = resampleLinear(result.audio, result.sampleRate, WAKE_SAMPLE_RATE);
        clips[head].push({
          id: `tts-${Date.now()}-${i}`,
          label: 1,
          source: 'tts',
          samples: samples16k,
          createdAt: Date.now(),
          voice: voice.id,
        });
      }
      await saveClips(head, clips[head]);
      message = t(
        'Created {count} synthetic positive examples ({family}). ⚠ TTS voices sometimes mispronounce the keyword – listen to the new entries above and delete mispronounced ones before training.',
        { count: voices.length, family },
      );
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    } finally {
      synthBusy = false;
      busyLabel = null;
      busyProgress = 0;
      app.notify();
    }
  });

  clipOnlyFlagged.addEventListener('change', () => {
    onlyFlagged = clipOnlyFlagged.checked;
    lastClipKey = '';
    app.notify();
  });

  clearBtn.addEventListener('click', async () => {
    const head = activeHead;
    stopClipPlayback();
    clips[head] = [];
    try {
      await deleteClips(head);
    } catch {
      /* ignore */
    }
    message = t('Examples deleted. The trained model remains; record new examples first for a new training.');
    errorMessage = '';
    lastClipKey = '';
    lastModelKey = '';
    lastHeadRenderKey = '';
    app.notify();
  });

  resetAllBtn.addEventListener('click', async () => {
    if (!window.confirm(t('Delete all examples and the trained model for this keyword? Then record fresh examples.'))) return;
    const head = activeHead;
    stopLiveTest();
    stopClipPlayback();
    clips[head] = [];
    try {
      await deleteClips(head);
      await deleteModelData(head);
      await app.refreshWakeModels();
      message = t('Everything reset (examples + model). Now record fresh examples: 5–10 positives, 5–10 negatives, 2–3 background – judge by ear, not by score.');
      errorMessage = '';
      lastClipKey = '';
      lastModelKey = '';
      lastHeadRenderKey = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
    app.notify();
  });

  trainBtn.addEventListener('click', async () => {
    if (training) return;
    const head = activeHead;
    const keyword = keywordFor(head).trim();
    if (!keyword) {
      setError(t('Please enter a keyword phrase.'));
      return;
    }
    const list = clips[head];
    const positives = list.filter((c) => c.label === 1).length;
    const negatives = list.filter((c) => c.label === 0).length;
    const negWords = list.filter((c) => c.label === 0 && c.source !== 'background').length;
    const negBg = list.filter((c) => c.source === 'background').length;
    const quietCount = list.filter((c) => c.source !== 'background' && clipRms(c.samples) < WAKE_MIN_CLIP_RMS).length;
    if (positives < 2 || negatives < 2) {
      setError(t('At least 2 positive and 2 negative examples are required.'));
      return;
    }
    stopLiveTest();
    training = true;
    errorMessage = '';
    message = '';
    app.notify();
    // Let the UI paint the busy state before the synchronous training runs.
    await new Promise((resolve) => window.setTimeout(resolve, 30));
    try {
      const data = await app.trainWakeHead(head, keyword, list);
      const trainedHealth = evaluateWakeModel(data, false);
      message = t('Model trained: threshold {threshold}, validation accuracy {accuracy} %.', {
        threshold: data.threshold.toFixed(2),
        accuracy: Math.round(data.metrics.valAccuracy * 100),
      });
      if (!trainedHealth.usable) {
        if (trainedHealth.negativesLeaking) {
          message += t(' ⚠ At least one negative example triggers (scores overlap) – inspect examples and retrain.');
        } else {
          message += t(' ⚠ Model does not recognize {count} positive example(s) (only {percent} % recognized) – record more positives or retrain.', {
            count: trainedHealth.missedPositives,
            percent: Math.round(trainedHealth.positiveRecall * 100),
          });
        }
      } else if (trainedHealth.missedPositives) {
        message += t(' Note: {count} positive example(s) are not recognized by the model – the model is still usable ({percent} % hit rate).', {
          count: trainedHealth.missedPositives,
          percent: Math.round(trainedHealth.positiveRecall * 100),
        });
      }
      if (quietCount) {
        message += t(' {count} too quiet recording(s) were not used for training.', { count: quietCount });
      }
      if (positives < 5 || negWords < 5 || negBg < 2) {
        message += t(' Note: {pos} positive / {neg} negative / {bg} background – recommended are 5–10 positive, 5–10 negative and 2–3 background recordings.', {
          pos: positives,
          neg: negWords,
          bg: negBg,
        });
      }
      if (head === 'start') {
        message += t(' In the Dictation tab, choose Start detection: Wake-word model (trained).');
      }
      stopLiveTest();
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    } finally {
      training = false;
      lastModelKey = '';
      lastClipKey = '';
      lastHeadRenderKey = '';
      app.notify();
    }
  });

  deleteModelBtn.addEventListener('click', async () => {
    stopLiveTest();
    stopClipPlayback();
    try {
      await deleteModelData(activeHead);
      await app.refreshWakeModels();
      message = t('Model deleted.');
      errorMessage = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
    app.notify();
  });

  testBtn.addEventListener('click', async () => {
    if (liveTest) {
      stopLiveTest();
      app.notify();
      return;
    }
    const model = app.wakeModels[activeHead];
    if (!model) {
      setError(t('No trained model for this keyword.'));
      return;
    }
    stopLiveTest();
    const mic = new MicCapture();
    const detector = new WakeDetector(model);
    let now = 0;
    mic.onChunk = (chunk) => {
      now += (chunk.length / WAKE_SAMPLE_RATE) * 1000;
      setInputLevel(chunk);
      const result = detector.push(chunk, now);
      if (!result) return;
      liveScore = result.smoothScore;
      if (result.triggered) {
        liveScoreEl.classList.add('triggered');
        liveVal.textContent = 'TRIGGER';
        window.clearTimeout(triggerFlashTimer);
        triggerFlashTimer = window.setTimeout(() => {
          if (liveTest) {
            liveScoreEl.classList.remove('triggered');
            updateLiveDom();
          }
        }, 1100);
      } else {
        updateLiveDom();
      }
    };
    try {
      await mic.start();
      liveMic = mic;
      liveTest = true;
      errorMessage = '';
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
      void mic.stop();
    }
    app.notify();
  });

  void Promise.all([loadClips('start'), loadClips('stop')])
    .then(([start, stop]) => {
      clips.start = start;
      clips.stop = stop;
      app.notify();
    })
    .catch((err: unknown) => {
      errorMessage = t('Examples could not be loaded from IndexedDB: {error}', { error: err instanceof Error ? err.message : String(err) });
      app.notify();
    });

  const unsubscribe = app.subscribe(sync);
  sync();
  return {
    el,
    destroy() {
      unsubscribe();
      stopLiveTest();
      stopClipPlayback();
      liveMic = null;
    },
  };
}
