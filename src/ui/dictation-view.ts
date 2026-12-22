import type { App } from '../app';
import { forwardTargetDescription, forwardTransportLabel, type ForwardTransport } from '../agent/adapter';
import { t } from '../i18n';
import { STT_MODELS } from '../stt/models';
import type { SttLanguage } from '../stt/models';
import type { WakeMode } from '../dictation/controller';
import { escapeHtml, formatClock, icon } from './dom';
import type { View } from './view';

export function createDictationView(app: App): View {
  const el = document.createElement('div');
  el.className = 'view';
  el.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Speech-to-Text</p>
        <h1>${t('Dictation')}</h1>
        <p class="lede">${t('Say your start word, then speak freely – the text appears live. The stop word (or the button) ends dictation and shows the full text.')}</p>
      </div>
    </header>

    <div class="panel mic-panel">
      <div class="mic-row">
        <button id="mic-toggle" class="btn btn-primary btn-lg mic-toggle">${icon('mic')}<span>${t('Enable microphone')}</span></button>
        <div class="level-meter" title="${t('Microphone level')}"><div id="level-fill"></div></div>
        <span id="mic-status" class="status-text">${t('Microphone off')}</span>
      </div>
      <div id="stt-progress" class="progress hidden">
        <div class="progress-bar" id="stt-progress-bar"><div id="stt-progress-fill"></div></div>
        <span class="progress-label" id="stt-progress-label"></span>
      </div>
      <div id="stt-error" class="alert alert-error hidden">${icon('alert')}<span id="stt-error-text"></span></div>
    </div>

    <div class="panel">
      <h2>${icon('training')} ${t('Trigger & model')}</h2>
      <div class="field-grid">
        <div class="field">
          <label for="language-select">${t('Speech language')}</label>
          <select id="language-select">
            <option value="de">${t('German')}</option>
            <option value="en">${t('English')}</option>
          </select>
        </div>
        <div class="field">
          <label for="model-select">${t('STT model')}</label>
          <select id="model-select"></select>
          <span class="hint" id="model-hint"></span>
        </div>
        <div class="field span-all">
          <label for="stt-prompt">${t('Context prompt (optional)')}</label>
          <input id="stt-prompt" type="text" maxlength="400" autocomplete="off" placeholder="${t('e.g. VoxVisor, Otto, local speech assistant')}" />
          <span class="hint">${t('Whisper only: names and technical terms help recognition. The prompt is not spoken.')}</span>
        </div>
        <div class="field">
          <label for="wake-mode-select">${t('Start detection')}</label>
          <select id="wake-mode-select">
            <option value="transcript">${t('Transcript (instant, no training)')}</option>
            <option value="model">${t('Wake-word model (trained)')}</option>
            <option value="manual">${t('Manual only (buttons)')}</option>
          </select>
        </div>
        <div class="field">
          <label for="start-keyword">${t('Start word')}</label>
          <input id="start-keyword" type="text" placeholder="${t('e.g. Hey Hub')}" autocomplete="off" />
        </div>
        <div class="field">
          <label for="stop-keyword">${t('Stop word')}</label>
          <input id="stop-keyword" type="text" placeholder="${t('e.g. Stop dictation')}" autocomplete="off" />
        </div>
        <div class="field">
          <label for="auto-stop-select">${t('Auto-stop on silence')}</label>
          <select id="auto-stop-select">
            <option value="0">${t('Off (stop word/button only)')}</option>
            <option value="2000">${t('After 2 s of silence')}</option>
            <option value="3000">${t('After 3 s of silence')}</option>
            <option value="5000">${t('After 5 s of silence')}</option>
          </select>
        </div>
      </div>
      <div id="wake-hint" class="alert alert-info mt-12 hidden">${icon('alert')}<span></span></div>
    </div>

    <div class="panel">
      <div class="transcript-head">
        <h2>${icon('mic')} ${t('Transcript')}</h2>
        <span id="dictation-badge" class="badge">${t('Microphone off')}</span>
      </div>
      <div class="dictation-status" id="dictation-status"></div>
      <div class="transcript-live" id="live-box" aria-live="polite"><span class="placeholder">${t('Enable the microphone and say your start word.')}</span></div>
      <div class="actions">
        <button id="dictation-toggle" class="btn btn-primary" disabled>${icon('mic')}<span>${t('Start dictation')}</span></button>
        <button id="copy-text" class="btn" disabled>${icon('copy')}<span>${t('Copy')}</span></button>
        <button id="send-agent" class="btn" disabled>${icon('send')}<span>${t('Send to agent')}</span></button>
        <button id="speak-text" class="btn" disabled>${icon('speaker')}<span>${t('Read aloud (TTS)')}</span></button>
      </div>
      <div class="dictation-target mt-8">
        <label for="dictation-transport">${t('Forwarding:')}</label>
        <select id="dictation-transport">
          <option value="none">${t('Deactivated')}</option>
          <option value="voicehub">${t('VoiceHub → agent (SSE)')}</option>
          <option value="llm">${t('LLM (OpenAI-compatible)')}</option>
          <option value="demo">${t('Demo LLM (fake)')}</option>
          <option value="http">HTTP POST</option>
          <option value="websocket">WebSocket</option>
        </select>
        <span id="dictation-forward-desc" class="inline-note"></span>
        <a href="#/agent" class="inline-note">${t('Configure target')}</a>
      </div>
      <div id="dictation-send-feedback" class="alert mt-8 hidden">${icon('alert')}<span></span></div>
      <div class="meters hidden" id="wake-meters">
        <div class="meter-item">
          <span>${t('Start word')}</span>
          <div class="mini-meter"><div id="start-score-fill"></div></div>
          <span class="value" id="start-score-val">0.00</span>
        </div>
        <div class="meter-item">
          <span>${t('Stop word')}</span>
          <div class="mini-meter"><div id="stop-score-fill"></div></div>
          <span class="value" id="stop-score-val">0.00</span>
        </div>
      </div>
      <div id="dictation-error" class="alert alert-error mt-12 hidden">${icon('alert')}<span id="dictation-error-text"></span></div>
    </div>

    <div class="panel">
      <h2>${icon('copy')} ${t('Recent dictations')}</h2>
      <div id="history-list" class="list"></div>
    </div>
  `;

  const $ = <T extends HTMLElement | HTMLSelectElement | HTMLInputElement>(selector: string) => el.querySelector<T>(selector)!;
  const micToggle = $<HTMLButtonElement>('#mic-toggle');
  const levelFill = $<HTMLDivElement>('#level-fill');
  const micStatus = $<HTMLSpanElement>('#mic-status');
  const sttProgress = $<HTMLDivElement>('#stt-progress');
  const sttProgressBar = $<HTMLDivElement>('#stt-progress-bar');
  const sttProgressFill = $<HTMLDivElement>('#stt-progress-fill');
  const sttProgressLabel = $<HTMLSpanElement>('#stt-progress-label');
  const sttError = $<HTMLDivElement>('#stt-error');
  const sttErrorText = $<HTMLSpanElement>('#stt-error-text');
  const languageSelect = $<HTMLSelectElement>('#language-select');
  const modelSelect = $<HTMLSelectElement>('#model-select');
  const modelHint = $<HTMLSpanElement>('#model-hint');
  const promptInput = $<HTMLInputElement>('#stt-prompt');
  const wakeModeSelect = $<HTMLSelectElement>('#wake-mode-select');
  const startKeyword = $<HTMLInputElement>('#start-keyword');
  const stopKeyword = $<HTMLInputElement>('#stop-keyword');
  const autoStopSelect = $<HTMLSelectElement>('#auto-stop-select');
  const wakeHint = $<HTMLDivElement>('#wake-hint');
  const dictationBadge = $<HTMLSpanElement>('#dictation-badge');
  const dictationStatus = $<HTMLDivElement>('#dictation-status');
  const liveBox = $<HTMLDivElement>('#live-box');
  const dictationToggle = $<HTMLButtonElement>('#dictation-toggle');
  const copyBtn = $<HTMLButtonElement>('#copy-text');
  const sendBtn = $<HTMLButtonElement>('#send-agent');
  const speakBtn = $<HTMLButtonElement>('#speak-text');
  const transportSelect = $<HTMLSelectElement>('#dictation-transport');
  const forwardDesc = $<HTMLSpanElement>('#dictation-forward-desc');
  const sendFeedbackBox = $<HTMLDivElement>('#dictation-send-feedback');
  const sendFeedbackText = $<HTMLSpanElement>('#dictation-send-feedback span:last-child');
  let sendFeedback: { status: 'ok' | 'error' | 'info'; text: string } | null = null;
  const wakeMeters = $<HTMLDivElement>('#wake-meters');
  const startScoreFill = $<HTMLDivElement>('#start-score-fill');
  const startScoreVal = $<HTMLSpanElement>('#start-score-val');
  const stopScoreFill = $<HTMLDivElement>('#stop-score-fill');
  const stopScoreVal = $<HTMLSpanElement>('#stop-score-val');
  const dictationError = $<HTMLDivElement>('#dictation-error');
  const dictationErrorText = $<HTMLSpanElement>('#dictation-error-text');
  const historyList = $<HTMLDivElement>('#history-list');

  let lastHistoryKey = '';
  let lastLiveKey = '';
  let busyToggle = false;

  const repopulateModels = () => {
    const language = app.settings.language;
    const compatible = app.sttModelsForLanguage(language);
    if (!compatible.some((m) => m.id === app.settings.sttModelId) && compatible.length) {
      app.updateSettings({ sttModelId: compatible[0].id });
    }
    modelSelect.innerHTML = compatible
      .map((m) => `<option value="${m.id}">${escapeHtml(m.label)} · ~${m.sizeMb} MB</option>`)
      .join('');
    modelSelect.value = app.settings.sttModelId;
    const current = compatible.find((m) => m.id === app.settings.sttModelId);
    const backend = app.stt.device ? ` · ${app.stt.device === 'webgpu' ? 'WebGPU' : 'WASM'}` : '';
    modelHint.textContent = `${current?.note ?? ''}${backend}`;
  };

  const renderHistory = () => {
    const key = app.history
      .map((h) => `${h.id}:${h.sent ?? ''}:${h.sentTransport ?? ''}:${h.sendError ?? ''}:${h.sentAnswer ?? ''}`)
      .join('|');
    if (key === lastHistoryKey) return;
    lastHistoryKey = key;
    historyList.innerHTML = '';
    if (!app.history.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = t('No dictations yet. Finished dictations appear here.');
      historyList.append(empty);
      return;
    }
    for (const record of app.history) {
      const item = document.createElement('div');
      item.className = 'list-item';
      const body = document.createElement('div');
      body.className = 'body';
      const text = document.createElement('div');
      text.className = 'text';
      text.textContent = record.text;
      const meta = document.createElement('div');
      meta.className = 'meta';
      const time = document.createElement('span');
      time.textContent = `${formatClock(record.ts)} · ${record.language.toUpperCase()}`;
      meta.append(time);
      if (record.startedBy === 'wake') {
        const s = document.createElement('span');
        s.textContent = t('via wake word');
        meta.append(s);
      } else if (record.startedBy === 'transcript') {
        const s = document.createElement('span');
        s.textContent = t('via start word in transcript');
        meta.append(s);
      }
      if (record.sent === 'ok') {
        const s = document.createElement('span');
        s.className = 'ok';
        s.textContent = t('sent ✓ · {transport}', {
          transport: record.sentTransport ? forwardTransportLabel(record.sentTransport) : t('Agent'),
        });
        meta.append(s);
      } else if (record.sent === 'error') {
        const s = document.createElement('span');
        s.className = 'err';
        const target = record.sentTransport ? ` (${forwardTransportLabel(record.sentTransport)})` : '';
        s.textContent = t('Sending failed{target}{error}', {
          target,
          error: record.sendError ? `: ${record.sendError}` : '',
        });
        meta.append(s);
      }
      body.append(text, meta);
      if (record.sentAnswer) {
        const answer = document.createElement('div');
        answer.className = 'history-answer';
        answer.textContent = t('Answer: {answer}', { answer: record.sentAnswer });
        body.append(answer);
      }
      item.append(body);
      const copy = document.createElement('button');
      copy.className = 'btn btn-sm btn-ghost';
      copy.innerHTML = `${icon('copy')}<span>${t('Copy')}</span>`;
      copy.addEventListener('click', () => {
        void navigator.clipboard?.writeText(record.text).catch(() => {});
      });
      const speak = document.createElement('button');
      speak.className = 'btn btn-sm btn-ghost';
      speak.innerHTML = `${icon('speaker')}<span>${t('Read aloud')}</span>`;
      speak.addEventListener('click', () => {
        app.ttsDraft = record.text;
        location.hash = '#/sprache';
      });
      item.append(copy, speak);
      historyList.append(item);
    }
  };

  const sync = () => {
    const state = app.dictation.getState();
    const settings = app.settings;

    // ----- Form values -----
    if (document.activeElement !== languageSelect) languageSelect.value = settings.language;
    if (document.activeElement !== modelSelect) modelSelect.value = settings.sttModelId;
    if (document.activeElement !== promptInput) promptInput.value = settings.sttPrompt;
    if (document.activeElement !== wakeModeSelect) wakeModeSelect.value = settings.wakeMode;
    if (document.activeElement !== autoStopSelect) autoStopSelect.value = String(settings.autoStopSilenceMs);
    if (document.activeElement !== startKeyword) startKeyword.value = settings.startKeyword;
    if (document.activeElement !== stopKeyword) stopKeyword.value = settings.stopKeyword;

    const currentModel = app.sttModelsForLanguage(settings.language).find((m) => m.id === settings.sttModelId);
    const backend = app.stt.device ? ` · ${app.stt.device === 'webgpu' ? 'WebGPU' : 'WASM'}` : '';
    const modelHintText = `${currentModel?.note ?? ''}${backend}`;
    if (modelHint.textContent !== modelHintText) modelHint.textContent = modelHintText;

    // ----- Mic panel -----
    micToggle.classList.toggle('live', state.listeningEnabled);
    micToggle.disabled = app.sttLoading || busyToggle;
    const micToggleLabel = micToggle.querySelector('span:last-child')!;
    micToggleLabel.textContent = app.sttLoading
      ? t('Model is loading …')
      : state.listeningEnabled
        ? t('Microphone running')
        : t('Enable microphone');
    const dbWidth = state.listeningEnabled ? Math.max(0, Math.min(100, ((state.levelDb + 60) / 60) * 100)) : 0;
    levelFill.style.width = `${dbWidth.toFixed(1)}%`;
    micStatus.textContent = state.listeningEnabled
      ? state.phase === 'listening'
        ? t('Dictation active')
        : t('Microphone on – waiting for start')
      : t('Microphone off');

    if (app.sttLoading) {
      sttProgress.classList.remove('hidden');
      const p = app.sttProgress;
      const percent = p && typeof p.progress === 'number' ? Math.max(0, Math.min(100, p.progress)) : null;
      sttProgressBar.classList.toggle('indeterminate', percent === null);
      sttProgressFill.style.width = percent === null ? '' : `${percent.toFixed(0)}%`;
      const modelSpec = STT_MODELS.find((m) => m.id === app.sttLoadingModelId);
      sttProgressLabel.textContent = percent === null
        ? t('{model} is loading …', { model: modelSpec?.label ?? t('Model') })
        : `${modelSpec?.label ?? t('Model')} · ${p?.file || 'Download'} · ${percent.toFixed(0)} %`;
    } else {
      sttProgress.classList.add('hidden');
    }
    if (app.sttError) {
      sttError.classList.remove('hidden');
      sttErrorText.textContent = t('STT model: {error}', { error: app.sttError });
    } else {
      sttError.classList.add('hidden');
    }

    // ----- Wake hint -----
    let hint = '';
    if (settings.wakeMode === 'transcript') {
      hint = t('Start word “{keyword}” is detected in the transcript. Works with any phrase without training while the microphone is active.', {
        keyword: settings.startKeyword || '–',
      });
    } else if (settings.wakeMode === 'model') {
      const model = app.wakeModels.start;
      hint = model
        ? t('Trained wake-word model active (threshold {threshold}, keyword “{keyword}”). Detection runs continuously and very lightweight.', {
            threshold: model.data.threshold.toFixed(2),
            keyword: model.data.keyword,
          })
        : t('No start-word model trained yet. Open “Training”, record examples and train – or use transcript mode.');
    } else {
      hint = t('Manual mode: start and stop dictation with the buttons. The stop word is not evaluated.');
    }
    const wakeHintText = wakeHint.querySelector('span:last-child')!;
    if (wakeHintText.textContent !== hint) wakeHintText.textContent = hint;
    wakeHint.classList.remove('hidden');

    // ----- Transcript panel -----
    if (state.finalizing) {
      dictationBadge.textContent = t('Finishing …');
      dictationBadge.className = 'badge warn';
    } else if (state.phase === 'listening') {
      dictationBadge.textContent = '● live';
      dictationBadge.className = 'badge live';
    } else if (state.listeningEnabled) {
      dictationBadge.textContent = t('Ready');
      dictationBadge.className = 'badge ok';
    } else {
      dictationBadge.textContent = t('Microphone off');
      dictationBadge.className = 'badge';
    }

    let statusText = state.notice;
    if (!state.listeningEnabled && !state.finalizing && state.phase === 'idle') {
      statusText = t('Microphone off – enable it above to dictate via start word.');
    } else if (state.listeningEnabled && state.phase === 'idle' && !state.finalizing) {
      if (settings.wakeMode === 'transcript') statusText = t('Waiting for “{keyword}” …', { keyword: settings.startKeyword });
      else if (settings.wakeMode === 'model') {
        statusText = app.wakeModels.start
          ? t('Waiting for wake word “{keyword}” …', { keyword: app.wakeModels.start.data.keyword })
          : t('No start-word model trained – train one in the Training tab or switch mode.');
      } else statusText = t('Ready – start dictation manually below.');
    } else if (state.phase === 'listening' && !state.finalizing) {
      statusText = state.notice || t('Listening – speak now.');
    }
    if (state.sttBusy && state.phase === 'listening') {
      statusText = `${statusText}${t(' · transcribing …')}`;
    }
    if (dictationStatus.textContent !== statusText) dictationStatus.textContent = statusText;

    // Live box rendering (avoid DOM churn when unchanged).
    const liveKey = `${state.phase}|${state.finalizing}|${state.interimText}|${state.finalText}|${settings.startKeyword}|${state.listeningEnabled}|${settings.wakeMode}`;
    if (liveKey !== lastLiveKey) {
      lastLiveKey = liveKey;
      liveBox.classList.toggle('listening', state.phase === 'listening' && !state.finalizing);
      if (state.phase === 'listening') {
        liveBox.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'interim';
        span.textContent = state.interimText || '…';
        liveBox.append(span);
      } else if (state.finalText) {
        liveBox.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'final-text';
        span.textContent = state.finalText;
        liveBox.append(span);
      } else {
        liveBox.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'placeholder';
        span.textContent = state.listeningEnabled
          ? settings.wakeMode === 'manual'
            ? t('Press “Start dictation” and speak.')
            : t('Say “{keyword}” and then speak freely.', { keyword: settings.startKeyword })
          : t('Enable the microphone and say your start word.');
        liveBox.append(span);
      }
    }

    // Buttons
    const listening = state.phase === 'listening';
    dictationToggle.disabled = !state.listeningEnabled || state.finalizing;
    dictationToggle.classList.toggle('btn-danger', listening);
    dictationToggle.classList.toggle('btn-primary', !listening);
    const toggleLabel = dictationToggle.querySelector('span:last-child')!;
    toggleLabel.textContent = state.finalizing ? t('Finishing up …') : listening ? t('Stop & finish') : t('Start dictation');

    const displayText = listening ? state.interimText : state.finalText;
    copyBtn.disabled = !displayText;
    sendBtn.disabled = !displayText || listening;
    speakBtn.disabled = !displayText || listening;

    // Active forwarding target so the user sees where "An Agent senden" goes.
    const transport = settings.forward.transport;
    if (document.activeElement !== transportSelect) transportSelect.value = transport;
    let forwardText = '';
    if (transport === 'none') {
      forwardText = t('deactivated – choose or configure a target above');
    } else {
      forwardText = forwardTargetDescription(settings.forward);
      if (transport === 'voicehub' && app.voicehubStatus) {
        forwardText += t(' · {count} agent listeners connected', { count: app.voicehubStatus.consumers });
      }
    }
    forwardDesc.textContent = forwardText;
    const sendLabel = sendBtn.querySelector('span:last-child')!;
    const transportLabel =
      transport === 'llm' || transport === 'demo'
        ? t('Send to LLM')
        : transport === 'voicehub'
          ? t('Send to omp')
          : t('Send to agent');
    sendBtn.dataset.normalLabel = transportLabel;
    if (!sendBtn.dataset.label) sendLabel.textContent = transportLabel;
    if (sendFeedback) {
      sendFeedbackBox.className = `alert mt-8 ${sendFeedback.status === 'ok' ? 'alert-success' : sendFeedback.status === 'error' ? 'alert-error' : 'alert-info'}`;
      sendFeedbackText.textContent = sendFeedback.text;
    } else {
      sendFeedbackBox.className = 'alert mt-8 hidden';
    }

    // Wake meters
    const showMeters = settings.wakeMode === 'model' && Boolean(app.wakeModels.start || app.wakeModels.stop);
    wakeMeters.classList.toggle('hidden', !showMeters);
    if (showMeters) {
      startScoreFill.style.width = `${Math.min(100, state.startScore * 100).toFixed(0)}%`;
      startScoreVal.textContent = state.startScore.toFixed(2);
      stopScoreFill.style.width = `${Math.min(100, state.stopScore * 100).toFixed(0)}%`;
      stopScoreVal.textContent = state.stopScore.toFixed(2);
    }

    // Dictation error
    const errorText = state.error;
    if (errorText) {
      dictationError.classList.remove('hidden');
      dictationErrorText.textContent = errorText;
    } else {
      dictationError.classList.add('hidden');
    }

    renderHistory();
  };

  // ----- Event wiring -----
  micToggle.addEventListener('click', async () => {
    if (busyToggle) return;
    busyToggle = true;
    app.notify();
    try {
      await app.toggleListening();
    } catch {
      /* state shows error */
    } finally {
      busyToggle = false;
      app.notify();
    }
  });

  languageSelect.addEventListener('change', () => {
    const language = languageSelect.value as SttLanguage;
    const compatible = app.sttModelsForLanguage(language);
    const modelId = compatible.some((m) => m.id === app.settings.sttModelId)
      ? app.settings.sttModelId
      : compatible[0].id;
    app.updateSettings({ language, sttModelId: modelId });
    repopulateModels();
  });

  modelSelect.addEventListener('change', () => {
    app.updateSettings({ sttModelId: modelSelect.value });
  });

  promptInput.addEventListener('input', () => {
    app.updateSettings({ sttPrompt: promptInput.value.slice(0, 400) });
  });

  wakeModeSelect.addEventListener('change', () => {
    app.updateSettings({ wakeMode: wakeModeSelect.value as WakeMode });
  });

  autoStopSelect.addEventListener('change', () => {
    app.updateSettings({ autoStopSilenceMs: Number(autoStopSelect.value) });
  });

  startKeyword.addEventListener('input', () => {
    app.updateSettings({ startKeyword: startKeyword.value });
  });

  stopKeyword.addEventListener('input', () => {
    app.updateSettings({ stopKeyword: stopKeyword.value });
  });

  dictationToggle.addEventListener('click', async () => {
    const state = app.dictation.getState();
    if (state.phase === 'listening') {
      await app.dictation.stopDictation('manual');
    } else {
      await app.dictation.startDictation('manual', '', true);
    }
  });

  copyBtn.addEventListener('click', async () => {
    const state = app.dictation.getState();
    const text = state.phase === 'listening' ? state.interimText : state.finalText;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      flashButton(copyBtn, t('Copied ✓'));
    } catch {
      flashButton(copyBtn, t('Copy failed'));
    }
  });

  transportSelect.addEventListener('change', () => {
    const transport = transportSelect.value as ForwardTransport;
    sendFeedback = null;
    app.updateForward({ transport });
    if (transport === 'voicehub') void app.refreshVoiceHubStatus();
  });

  sendBtn.addEventListener('click', async () => {
    const text = app.dictation.getState().finalText;
    if (!text) return;
    sendFeedback = null;
    if (app.settings.forward.transport === 'none') {
      sendFeedback = {
        status: 'error',
        text: t('No transport active. Pick a target under “Forwarding” above (e.g. “VoiceHub → agent (SSE)” or “LLM (OpenAI-compatible)”).'),
      };
      app.notify();
      flashButton(sendBtn, t('No transport active'));
      return;
    }
    flashButton(sendBtn, t('Sending …'), false);
    const record = await app.forwardTranscript(text, app.settings.language);
    const latest = app.history[0];
    if (latest && latest.text === text) {
      latest.sent = record.status === 'ok' ? 'ok' : record.status === 'error' ? 'error' : 'none';
      latest.sendError = record.error;
      latest.sentTransport = record.transport;
      latest.sentAnswer = record.answer;
    }
    if (record.status === 'ok') {
      const label = forwardTransportLabel(record.transport);
      const answer = record.answer?.trim();
      const answerText = answer
        ? t(' · Answer: {answer}', { answer: answer.length > 500 ? `${answer.slice(0, 500)} …` : answer })
        : record.transport === 'llm' || record.transport === 'demo'
          ? ''
          : t(' · transcript delivered');
      sendFeedback = { status: 'ok', text: t('Sent to {label} ✓{answer}', { label, answer: answerText }) };
    } else {
      sendFeedback = {
        status: 'error',
        text: t('Sending via {target} failed{error} Check the target above or in the Agent tab.', {
          target: forwardTargetDescription(app.settings.forward),
          error: record.error ? `: ${record.error}` : '.',
        }),
      };
    }
    app.notify();
    flashButton(sendBtn, record.status === 'ok' ? t('Sent ✓') : t('Sending failed'));
  });

  speakBtn.addEventListener('click', () => {
    const state = app.dictation.getState();
    const text = state.phase === 'listening' ? state.interimText : state.finalText;
    if (!text) return;
    app.ttsDraft = text;
    location.hash = '#/sprache';
  });

  languageSelect.value = app.settings.language;
  repopulateModels();
  wakeModeSelect.value = app.settings.wakeMode;
  autoStopSelect.value = String(app.settings.autoStopSilenceMs);
  startKeyword.value = app.settings.startKeyword;
  stopKeyword.value = app.settings.stopKeyword;
  promptInput.value = app.settings.sttPrompt;

  const unsubscribe = app.subscribe(sync);
  if (app.settings.forward.transport === 'voicehub') void app.refreshVoiceHubStatus();
  sync();
  return { el, destroy: unsubscribe };
}

function flashButton(button: HTMLButtonElement, label: string, restore = true): void {
  const span = button.querySelector('span:last-child');
  if (!span) return;
  const previousTimer = Number(button.dataset.timer ?? '');
  if (previousTimer) window.clearTimeout(previousTimer);
  if (!button.dataset.label) {
    button.dataset.label = button.dataset.normalLabel ?? span.textContent ?? '';
  }
  span.textContent = label;
  if (!restore) return;
  const timer = window.setTimeout(() => {
    span.textContent = button.dataset.normalLabel ?? button.dataset.label ?? span.textContent ?? '';
    delete button.dataset.label;
    delete button.dataset.timer;
  }, 1800);
  button.dataset.timer = String(timer);
}
