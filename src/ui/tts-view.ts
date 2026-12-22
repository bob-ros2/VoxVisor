import type { App } from '../app';
import { t } from '../i18n';
import { TTS_MODEL_LABELS } from '../tts/tts-client';
import { formatBytes, icon } from './dom';
import type { View } from './view';

const MODEL_ORDER = ['kale', 'kale-fresh-en', 'voca64'];
const MAX_TEXT = 500;

export function createTtsView(app: App): View {
  const el = document.createElement('div');
  el.className = 'view';
  el.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Text-to-Speech</p>
        <h1>${t('Speech')}</h1>
        <p class="lede">${t('Turn text into spoken language – locally in your browser with Kale Nano (German/English) and Voca64. Choose the reference voice, language and gender below.')}</p>
      </div>
    </header>

    <div class="tts-grid">
      <div class="panel">
        <h2>${icon('speaker')} ${t('Voice & reference')}</h2>
        <div class="field-grid two">
          <div class="field">
            <label for="tts-model">${t('Model')}</label>
            <select id="tts-model"></select>
          </div>
          <div class="field">
            <label for="tts-language">${t('Language')}</label>
            <select id="tts-language"></select>
          </div>
          <div class="field">
            <label for="tts-gender">${t('Gender')}</label>
            <select id="tts-gender">
              <option value="all">${t('All')}</option>
              <option value="w">${t('Female')}</option>
              <option value="m">${t('Male')}</option>
            </select>
          </div>
          <div class="field">
            <label for="tts-voice">${t('Reference voice')}</label>
            <select id="tts-voice"></select>
          </div>
        </div>
        <div class="field mt-12">
          <label for="tts-speed">${t('Speaking rate')} <output id="tts-speed-out">1.00×</output></label>
          <div class="range-row">
            <input id="tts-speed" type="range" min="0.75" max="1.5" step="0.05" value="1" />
            <output id="tts-speed-value">1.00×</output>
          </div>
        </div>
        <div class="voice-box" id="voice-box"></div>
        <div class="alert alert-info mt-12">${icon('alert')}<span>${t('These models are fixed voice rosters (Apache-2.0): no zero-shot cloning from reference audio. “Reference voice” is the selected voice from the roster; “reference text” is the text you enter. Filter by language and gender above.')}</span></div>
      </div>

      <div class="panel">
        <h2>${icon('speaker')} ${t('Text')}</h2>
        <div class="field">
          <label for="tts-text">${t('Text (max. {max} characters)', { max: MAX_TEXT })}</label>
          <textarea id="tts-text" maxlength="${MAX_TEXT}" placeholder="${t('Write what should be spoken …')}"></textarea>
          <div class="char-count"><span id="tts-char-count">0</span> / ${MAX_TEXT}</div>
        </div>
        <div class="actions">
          <button id="tts-speak" class="btn btn-primary">${icon('play')}<span>${t('Speak')}</span></button>
          <button id="tts-stop" class="btn">${icon('stop')}<span>${t('Stop')}</span></button>
          <button id="tts-download" class="btn" disabled>${icon('download')}<span>${t('Download WAV')}</span></button>
        </div>
        <div id="tts-progress" class="progress hidden">
          <div class="progress-bar" id="tts-progress-bar"><div id="tts-progress-fill"></div></div>
          <span class="progress-label" id="tts-progress-label"></span>
        </div>
        <div id="tts-status" class="status-text mt-12"></div>
        <div id="tts-error" class="alert alert-error mt-12 hidden">${icon('alert')}<span id="tts-error-text"></span></div>
        <details class="result-details" id="tts-details">
          <summary>${t('Last synthesis (normalized, phonemes)')}</summary>
          <dl class="kv">
            <dt>${t('Model')}</dt><dd id="tts-result-model">–</dd>
            <dt>${t('Voice')}</dt><dd id="tts-result-voice">–</dd>
            <dt>${t('Duration')}</dt><dd id="tts-result-duration">–</dd>
            <dt>${t('Normalized')}</dt><dd id="tts-result-normalized">–</dd>
            <dt>${t('Phonemes')}</dt><dd class="mono" id="tts-result-phones">–</dd>
          </dl>
        </details>
      </div>
    </div>
  `;

  const $ = <T extends HTMLElement | HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>(selector: string) => el.querySelector<T>(selector)!;
  const modelSelect = $<HTMLSelectElement>('#tts-model');
  const languageSelect = $<HTMLSelectElement>('#tts-language');
  const genderSelect = $<HTMLSelectElement>('#tts-gender');
  const voiceSelect = $<HTMLSelectElement>('#tts-voice');
  const speedRange = $<HTMLInputElement>('#tts-speed');
  const speedValue = $<HTMLOutputElement>('#tts-speed-value');
  const speedOut = $<HTMLOutputElement>('#tts-speed-out');
  const voiceBox = $<HTMLDivElement>('#voice-box');
  const textArea = $<HTMLTextAreaElement>('#tts-text');
  const charCount = $<HTMLSpanElement>('#tts-char-count');
  const speakBtn = $<HTMLButtonElement>('#tts-speak');
  const stopBtn = $<HTMLButtonElement>('#tts-stop');
  const downloadBtn = $<HTMLButtonElement>('#tts-download');
  const progressWrap = $<HTMLDivElement>('#tts-progress');
  const progressBar = $<HTMLDivElement>('#tts-progress-bar');
  const progressFill = $<HTMLDivElement>('#tts-progress-fill');
  const progressLabel = $<HTMLSpanElement>('#tts-progress-label');
  const statusEl = $<HTMLDivElement>('#tts-status');
  const errorBox = $<HTMLDivElement>('#tts-error');
  const errorText = $<HTMLSpanElement>('#tts-error-text');
  const resultModel = $<HTMLElement>('#tts-result-model');
  const resultVoice = $<HTMLElement>('#tts-result-voice');
  const resultDuration = $<HTMLElement>('#tts-result-duration');
  const resultNormalized = $<HTMLElement>('#tts-result-normalized');
  const resultPhones = $<HTMLElement>('#tts-result-phones');

  let lastVoiceKey = '';
  let lastResultKey = '';

  const languageName = (lang: string) => (lang === 'de' ? t('German') : t('English'));
  const genderName = (gender: string) => (gender === 'w' ? t('Female') : gender === 'm' ? t('Male') : t('Neutral'));

  const populateModels = () => {
    const manifest = app.tts.manifest;
    modelSelect.innerHTML = '';
    if (!manifest) {
      const opt = document.createElement('option');
      opt.textContent = t('TTS manifest loading …');
      modelSelect.append(opt);
      return;
    }
    const families = [...new Set([...MODEL_ORDER, ...Object.keys(manifest.models)])].filter((f) => manifest.models[f]);
    for (const family of families) {
      const opt = document.createElement('option');
      opt.value = family;
      const label = TTS_MODEL_LABELS[family] ?? family;
      opt.textContent = family === 'voca64' ? `${label} (DE/EN)` : label;
      modelSelect.append(opt);
    }
    modelSelect.value = app.settings.ttsFamily;
  };

  const populateLanguages = () => {
    const manifest = app.tts.manifest;
    const model = manifest?.models[app.settings.ttsFamily];
    const languages = model?.languages ?? ['de', 'en'];
    if (!languages.includes(app.settings.ttsLanguage)) {
      app.updateSettings({ ttsLanguage: languages[0] });
    }
    languageSelect.innerHTML = languages
      .map((lang) => `<option value="${lang}">${languageName(lang)}</option>`)
      .join('');
    languageSelect.value = app.settings.ttsLanguage;
  };

  const populateVoices = () => {
    const voices = app.tts.voices({
      language: app.settings.ttsLanguage,
      gender: app.settings.ttsGender,
      model: app.settings.ttsFamily,
    });
    voiceSelect.innerHTML = '';
    for (const voice of voices) {
      const opt = document.createElement('option');
      opt.value = voice.id;
      opt.textContent = voice.label;
      voiceSelect.append(opt);
    }
    if (voices.length && !voices.some((v) => v.id === app.settings.ttsVoice)) {
      app.updateSettings({ ttsVoice: voices[0].id });
      voiceSelect.value = voices[0].id;
    } else if (voices.some((v) => v.id === app.settings.ttsVoice)) {
      voiceSelect.value = app.settings.ttsVoice;
    }
    if (!voices.length) {
      const opt = document.createElement('option');
      opt.textContent = t('No voice matches the filters');
      voiceSelect.append(opt);
    }
  };

  const sync = () => {
    const settings = app.settings;
    const state = app.ttsState;

    if (document.activeElement !== modelSelect) modelSelect.value = settings.ttsFamily;
    if (document.activeElement !== languageSelect) languageSelect.value = settings.ttsLanguage;
    if (document.activeElement !== genderSelect) genderSelect.value = settings.ttsGender;
    if (document.activeElement !== voiceSelect) voiceSelect.value = settings.ttsVoice;
    if (document.activeElement !== speedRange) speedRange.value = String(settings.ttsSpeed);
    speedValue.textContent = `${Number(settings.ttsSpeed).toFixed(2)}×`;
    speedOut.textContent = `${Number(settings.ttsSpeed).toFixed(2)}×`;
    if (document.activeElement !== textArea) textArea.value = app.ttsDraft;
    charCount.textContent = String(textArea.value.length);

    const voiceKey = `${settings.ttsFamily}|${settings.ttsLanguage}|${settings.ttsGender}|${settings.ttsVoice}`;
    if (voiceKey !== lastVoiceKey) {
      lastVoiceKey = voiceKey;
      const voices = app.tts.voices({
        language: settings.ttsLanguage,
        gender: settings.ttsGender,
        model: settings.ttsFamily,
      });
      const selected = voices.find((v) => v.id === settings.ttsVoice);
      if (selected) {
        voiceBox.innerHTML = `${t('Reference voice')}: <strong>${TTS_MODEL_LABELS[selected.model] ?? selected.model}</strong> · ${genderName(selected.gender)} · ${languageName(selected.language)} · <span class="mono">${selected.id}</span><br/>${t('Reference text')}: ${t('the text you enter (max. {max} characters). Gender/language filters above change the selection.', { max: MAX_TEXT })}`;
      } else {
        voiceBox.textContent = t('No voice selected.');
      }
    }

    speakBtn.disabled = state.busy || !textArea.value.trim() || !app.ttsReady;
    const playLabel = speakBtn.querySelector('span:last-child')!;
    playLabel.textContent = state.busy ? t('Synthesizing …') : t('Speak');
    stopBtn.disabled = !state.busy && !app.player.playing;
    downloadBtn.disabled = !app.lastTts || state.busy;

    if (state.busy) {
      progressWrap.classList.remove('hidden');
      const progress = state.progress;
      if (progress && progress.totalBytes > 0) {
        const percent = Math.max(0, Math.min(100, (progress.verifiedBytes / progress.totalBytes) * 100));
        progressBar.classList.remove('indeterminate');
        progressFill.style.width = `${percent.toFixed(0)}%`;
        progressLabel.textContent = `${progress.detail || t('Model is loading')} · ${formatBytes(progress.verifiedBytes)} / ${formatBytes(progress.totalBytes)} (${percent.toFixed(0)} %)`;
      } else {
        progressBar.classList.add('indeterminate');
        progressFill.style.width = '';
        progressLabel.textContent = state.progress?.detail || t('Synthesis running …');
      }
    } else {
      progressWrap.classList.add('hidden');
    }

    statusEl.textContent = app.player.playing && !state.busy ? t('Playback running …') : state.status || (app.ttsReady ? t('Ready.') : t('Preparing TTS …'));
    if (state.error) {
      errorBox.classList.remove('hidden');
      errorText.textContent = state.error;
    } else if (app.ttsManifestError) {
      errorBox.classList.remove('hidden');
      errorText.textContent = app.ttsManifestError;
    } else {
      errorBox.classList.add('hidden');
    }

    const resultKey = app.lastTts ? `${app.lastTts.request.voice}|${app.lastTts.request.text}|${app.lastTts.result.audio.length}|${app.lastTts.request.family}` : '';
    if (resultKey !== lastResultKey) {
      lastResultKey = resultKey;
      const last = app.lastTts;
      if (last) {
        resultModel.textContent = TTS_MODEL_LABELS[last.request.family] ?? last.request.family;
        resultVoice.textContent = `${last.request.voice} (${languageName(last.request.language)})`;
        resultDuration.textContent = t('{seconds} s · {rate} Hz · speaking rate {speed}×', {
          seconds: (last.result.audio.length / last.result.sampleRate).toFixed(2),
          rate: last.result.sampleRate,
          speed: last.result.speed.toFixed(2),
        });
        resultNormalized.textContent = last.result.normalized || '–';
        resultPhones.textContent = last.result.phones || '–';
      } else {
        resultModel.textContent = '–';
        resultVoice.textContent = '–';
        resultDuration.textContent = '–';
        resultNormalized.textContent = '–';
        resultPhones.textContent = '–';
      }
    }
  };

  // ----- Events -----
  modelSelect.addEventListener('change', () => {
    const family = modelSelect.value;
    const model = app.tts.manifest?.models[family];
    const language = model?.languages.includes(app.settings.ttsLanguage)
      ? app.settings.ttsLanguage
      : (model?.languages[0] ?? app.settings.ttsLanguage);
    const voices = app.tts.voices({ language, gender: app.settings.ttsGender, model: family });
    const voice = voices.some((v) => v.id === app.settings.ttsVoice) ? app.settings.ttsVoice : (voices[0]?.id ?? '');
    app.updateSettings({ ttsFamily: family, ttsLanguage: language, ttsVoice: voice });
    lastVoiceKey = '';
    populateLanguages();
    populateVoices();
    sync();
  });

  languageSelect.addEventListener('change', () => {
    const language = languageSelect.value as 'de' | 'en';
    const voices = app.tts.voices({ language, gender: app.settings.ttsGender, model: app.settings.ttsFamily });
    const voice = voices[0]?.id ?? '';
    app.updateSettings({ ttsLanguage: language, ttsVoice: voice });
    lastVoiceKey = '';
    populateVoices();
    sync();
  });

  genderSelect.addEventListener('change', () => {
    const gender = genderSelect.value as 'all' | 'w' | 'm';
    const voices = app.tts.voices({ language: app.settings.ttsLanguage, gender, model: app.settings.ttsFamily });
    const voice = voices.some((v) => v.id === app.settings.ttsVoice) ? app.settings.ttsVoice : (voices[0]?.id ?? '');
    app.updateSettings({ ttsGender: gender, ttsVoice: voice });
    lastVoiceKey = '';
    populateVoices();
    sync();
  });

  voiceSelect.addEventListener('change', () => {
    app.updateSettings({ ttsVoice: voiceSelect.value });
    lastVoiceKey = '';
    sync();
  });

  speedRange.addEventListener('input', () => {
    app.updateSettings({ ttsSpeed: Number(speedRange.value) });
  });

  textArea.addEventListener('input', () => {
    app.ttsDraft = textArea.value.slice(0, MAX_TEXT);
    charCount.textContent = String(app.ttsDraft.length);
  });

  speakBtn.addEventListener('click', async () => {
    if (!app.ttsReady) {
      app.ttsManifestError = t('TTS is not ready yet.');
      app.notify();
      return;
    }
    if (!textArea.value.trim()) return;
    if (app.player.playing) app.player.stop();
    await app.speakTts(textArea.value);
  });

  stopBtn.addEventListener('click', () => {
    app.cancelTts();
  });

  downloadBtn.addEventListener('click', () => {
    const last = app.lastTts;
    if (!last) return;
    const blob = new Blob([last.wav.slice()], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `voxvisor-${last.request.family}-${last.request.voice}.wav`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  // Initial population (after manifest is available; sync re-populates when it arrives).
  populateModels();
  populateLanguages();
  populateVoices();
  let lastManifestKey = '';
  const unsubscribe = app.subscribe(() => {
    const manifestKey = app.tts.manifest ? Object.keys(app.tts.manifest.models).join(',') + app.settings.ttsFamily : '';
    if (manifestKey !== lastManifestKey) {
      lastManifestKey = manifestKey;
      populateModels();
      populateLanguages();
      populateVoices();
      lastVoiceKey = '';
    }
    sync();
  });
  sync();
  return { el, destroy: unsubscribe };
}
