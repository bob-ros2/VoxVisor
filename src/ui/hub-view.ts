import type { App } from '../app';
import { forwardTargetDescription } from '../agent/adapter';
import { t } from '../i18n';
import { TTS_MODEL_LABELS } from '../tts/tts-client';
import { icon } from './dom';
import type { View } from './view';

export function createHubView(app: App): View {
  const el = document.createElement('div');
  el.className = 'view';
  el.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">${t('Local speech hub')}</p>
        <h1>VoxVisor</h1>
        <p class="lede">${t('Speech-to-Text, Text-to-Speech, wake-word training, vision and agent forwarding – in your browser. Only the VoiceHub transport needs the local bridge proxy; no cloud, no audio uploads.')}</p>
      </div>
      <div class="hero-badge">${t('● 100% local')}</div>
    </header>

    <section class="flow" aria-label="${t('Flow')}">
      <div class="flow-step">
        <span class="num">1</span>
        <strong>${t('Start word')}</strong>
        <span>${t('“{keyword}” or a trained model starts dictation.', { keyword: app.settings.startKeyword })}</span>
      </div>
      <div class="flow-step">
        <span class="num">2</span>
        <strong>${t('Live transcript')}</strong>
        <span>${t('While you speak, text appears immediately in the browser.')}</span>
      </div>
      <div class="flow-step">
        <span class="num">3</span>
        <strong>${t('Stop word')}</strong>
        <span>${t('“{keyword}” stops recording and shows the full text.', { keyword: app.settings.stopKeyword })}</span>
      </div>
      <div class="flow-step">
        <span class="num">4</span>
        <strong>${t('To agent')}</strong>
        <span>${t('Optionally forward via HTTP POST, WebSocket, LLM or the local hub.')}</span>
      </div>
    </section>

    <div class="card-grid">
      <a class="module-card" href="#/dictation">
        <div class="card-top">
          <div class="card-icon">${icon('mic')}</div>
          <span class="badge" id="hub-dictation-badge">–</span>
        </div>
        <h3>${t('Dictation')}</h3>
        <p>${t('Start word, live transcription with small in-browser models, stop word and finished text to copy or send.')}</p>
        <div class="card-status"><span id="hub-dictation-status">–</span><span class="card-arrow">${t('Open →')}</span></div>
      </a>

      <a class="module-card" href="#/speech">
        <div class="card-top">
          <div class="card-icon">${icon('speaker')}</div>
          <span class="badge" id="hub-tts-badge">–</span>
        </div>
        <h3>${t('Speech')}</h3>
        <p>${t('Text-to-speech with Kale Nano (DE/EN) and Voca64 – choose voices by language and gender, audio is generated right in the browser.')}</p>
        <div class="card-status"><span id="hub-tts-status">–</span><span class="card-arrow">${t('Open →')}</span></div>
      </a>

      <a class="module-card" href="#/training">
        <div class="card-top">
          <div class="card-icon">${icon('training')}</div>
          <span class="badge" id="hub-wake-badge">–</span>
        </div>
        <h3>${t('Training')}</h3>
        <p>${t('Train your own wake words locally: record examples or generate synthetic ones, train a small model, test and save it.')}</p>
        <div class="card-status"><span id="hub-wake-status">–</span><span class="card-arrow">${t('Open →')}</span></div>
      </a>

      <a class="module-card" href="#/vision">
        <div class="card-top">
          <div class="card-icon">${icon('eye')}</div>
          <span class="badge" id="hub-vision-badge">–</span>
        </div>
        <h3>${t('Vision')}</h3>
        <p>${t('Webcam analysis directly in the browser: objects, hand gestures, face recognition with custom names, expression, gaze direction and pixelation of unknown faces.')}</p>
        <div class="card-status"><span id="hub-vision-status">–</span><span class="card-arrow">${t('Open →')}</span></div>
      </a>

      <a class="module-card" href="#/agent">
        <div class="card-top">
          <div class="card-icon">${icon('send')}</div>
          <span class="badge" id="hub-agent-badge">–</span>
        </div>
        <h3>${t('Agent')}</h3>
        <p>${t('Send finished transcripts to a text-in API (HTTP POST), a WebSocket, an OpenAI-compatible LLM or a VoiceHub-compatible hub.')}</p>
        <div class="card-status"><span id="hub-agent-status">–</span><span class="card-arrow">${t('Open →')}</span></div>
      </a>
    </div>

    <div class="panel mt-16">
      <h2>${icon('hub')} ${t('How it works')}</h2>
      <div class="field-grid">
        <div>
          <h3 style="margin-top:0">${t('Speech in')}</h3>
          <p class="inline-note">${t('The microphone is captured at 16 kHz. A VAD detects speech; Whisper or Moonshine transcribe locally in a web worker. Only forwarding leaves the browser – and only when you enable it.')}</p>
        </div>
        <div>
          <h3 style="margin-top:0">${t('Speech out')}</h3>
          <p class="inline-note">${t('TTS uses the open Fraunhofer IEM models Kale Nano DE/EN and Voca64 (Apache-2.0) with normalizer, phonemizer and ONNX inference entirely in the browser. Models are downloaded on first use and cached locally.')}</p>
        </div>
        <div>
          <h3 style="margin-top:0">${t('Custom keywords')}</h3>
          <p class="inline-note">${t('In transcript mode any typed phrase works as start/stop word. For fast, low-power detection, train a small log-mel MLP in the Training tab from your own recordings and optional synthetic TTS voices.')}</p>
        </div>
      </div>
    </div>
  `;

  const sync = () => {
    const dState = app.dictation.getState();
    const settings = app.settings;

    // Flow keywords update
    const flowKeyword = (index: number, text: string) => {
      const steps = el.querySelectorAll('.flow-step span:last-child');
      const step = steps[index];
      if (step) step.textContent = text;
    };
    flowKeyword(0, t('“{keyword}” or a trained model starts dictation.', { keyword: settings.startKeyword }));
    flowKeyword(2, t('“{keyword}” stops recording and shows the full text.', { keyword: settings.stopKeyword }));

    // Diktat card
    const dictationBadge = el.querySelector<HTMLElement>('#hub-dictation-badge')!;
    const dictationStatus = el.querySelector<HTMLElement>('#hub-dictation-status')!;
    if (dState.phase === 'listening') {
      dictationBadge.textContent = '● live';
      dictationBadge.className = 'badge live';
      dictationStatus.textContent = t('Dictation is running – text appears live');
    } else if (dState.listeningEnabled) {
      dictationBadge.textContent = t('Ready');
      dictationBadge.className = 'badge ok';
      const mode =
        settings.wakeMode === 'manual'
          ? t('manual start')
          : t('waiting for “{keyword}”', { keyword: settings.startKeyword });
      dictationStatus.textContent = t('Microphone on · {mode}', { mode });
    } else {
      dictationBadge.textContent = t('off');
      dictationBadge.className = 'badge';
      dictationStatus.textContent = t('Microphone off');
    }

    // TTS card
    const ttsBadge = el.querySelector<HTMLElement>('#hub-tts-badge')!;
    const ttsStatus = el.querySelector<HTMLElement>('#hub-tts-status')!;
    if (app.ttsReady && app.tts.manifest) {
      ttsBadge.textContent = t('Ready');
      ttsBadge.className = 'badge ok';
      const modelLabel = TTS_MODEL_LABELS[settings.ttsFamily] ?? settings.ttsFamily;
      const voiceCount = app.tts.voices({ language: settings.ttsLanguage, model: settings.ttsFamily }).length;
      ttsStatus.textContent = t('{model} · {count} voices ({lang})', {
        model: modelLabel,
        count: voiceCount,
        lang: settings.ttsLanguage.toUpperCase(),
      });
    } else if (app.ttsManifestError) {
      ttsBadge.textContent = t('Error');
      ttsBadge.className = 'badge warn';
      ttsStatus.textContent = app.ttsManifestError;
    } else {
      ttsBadge.textContent = t('Loading …');
      ttsBadge.className = 'badge';
      ttsStatus.textContent = t('TTS manifest loading …');
    }

    // Wake card
    const wakeBadge = el.querySelector<HTMLElement>('#hub-wake-badge')!;
    const wakeStatus = el.querySelector<HTMLElement>('#hub-wake-status')!;
    const startData = app.wakeModelData.start;
    const stopData = app.wakeModelData.stop;
    const trainedHeads = [startData ? t('Start') : null, stopData ? t('Stop') : null].filter(Boolean);
    if (trainedHeads.length) {
      wakeBadge.textContent = `${trainedHeads.length}/2`;
      wakeBadge.className = 'badge ok';
      wakeStatus.textContent = t('Trained: {heads}', { heads: trainedHeads.join(' + ') });
    } else {
      wakeBadge.textContent = '0/2';
      wakeBadge.className = 'badge';
      wakeStatus.textContent = t('No keyword model trained yet');
    }

    // Vision card
    const visionBadge = el.querySelector<HTMLElement>('#hub-vision-badge')!;
    const visionStatus = el.querySelector<HTMLElement>('#hub-vision-status')!;
    const vision = app.vision.getState();
    if (vision.running) {
      visionBadge.textContent = 'live';
      visionBadge.className = 'badge live';
      visionStatus.textContent = t('{faces} faces · {objects} objects · {hands} hands', {
        faces: vision.faces.length,
        objects: vision.objects.length,
        hands: vision.gestures.length,
      });
    } else if (vision.loading) {
      visionBadge.textContent = t('Loading …');
      visionBadge.className = 'badge';
      visionStatus.textContent = vision.loadingMessage || t('Models are loading …');
    } else {
      visionBadge.textContent = t('off');
      visionBadge.className = 'badge';
      visionStatus.textContent = vision.ready ? t('Models loaded · camera off') : t('Vision: camera off');
    }

    // Agent card
    const agentBadge = el.querySelector<HTMLElement>('#hub-agent-badge')!;
    const agentStatus = el.querySelector<HTMLElement>('#hub-agent-status')!;
    const fwd = settings.forward;
    if (fwd.transport === 'none') {
      agentBadge.textContent = t('off');
      agentBadge.className = 'badge';
      agentStatus.textContent = t('Forwarding disabled');
    } else {
      agentBadge.textContent = fwd.autoSend ? t('auto') : t('on');
      agentBadge.className = 'badge ok';
      agentStatus.textContent = forwardTargetDescription(fwd);
    }
  };

  const unsubscribe = app.subscribe(sync);
  sync();
  return { el, destroy: unsubscribe };
}

