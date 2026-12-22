import './styles.css';
import { App } from './app';
import { APP_CONFIG } from './config';
import { getLocale, LOCALE_LABELS, onLocaleChange, setLocale, t, type Locale } from './i18n';
import { installGlobalApi } from './api';
import { createAgentView } from './ui/agent-view';
import { createDictationView } from './ui/dictation-view';
import { createHubView } from './ui/hub-view';
import { createTrainingView } from './ui/training-view';
import { createTtsView } from './ui/tts-view';
import { createVisionView } from './ui/vision-view';
import { icon } from './ui/dom';
import type { View } from './ui/view';
import { resolveRoute, type RouteId } from './routes';

const routes: Record<RouteId, (app: App) => View> = {
  hub: createHubView,
  dictation: createDictationView,
  speech: createTtsView,
  training: createTrainingView,
  vision: createVisionView,
  agent: createAgentView,
};

const NAV: { route: RouteId; labelKey: string; icon: string }[] = [
  { route: 'hub', labelKey: 'Overview', icon: 'hub' },
  { route: 'dictation', labelKey: 'Dictation', icon: 'mic' },
  { route: 'speech', labelKey: 'Speech', icon: 'speaker' },
  { route: 'training', labelKey: 'Training', icon: 'training' },
  { route: 'vision', labelKey: 'Vision', icon: 'eye' },
  { route: 'agent', labelKey: 'Agent', icon: 'send' },
];

const app = new App();
const appRoot = document.querySelector<HTMLDivElement>('#app')!;
let activeView: View | null = null;
let mainEl: HTMLElement;

function currentRoute(): RouteId {
  const resolved = resolveRoute(location.hash);
  if (resolved.canonicalHash) {
    history.replaceState(null, '', `${location.pathname}${location.search}${resolved.canonicalHash}`);
  }
  return resolved.route;
}

function renderShell(): void {
  const locale = getLocale();
  document.documentElement.lang = locale;
  document.title = `VoxVisor – ${t('Speech in the browser')}`;
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = t('VoxVisor – local speech hub in the browser: speech-to-text, text-to-speech, wake-word training, vision and agent forwarding.');
  const demoBanner = APP_CONFIG.demoMode
    ? `<div class="demo-banner" role="status">${icon('alert')}<span>${t('Demo mode is active. The chat uses a fake LLM that never leaves the browser; all other features still run locally.')}</span></div>`
    : '';
  appRoot.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <a class="brand" href="#/hub">
          <span class="brand-mark">${icon('hub')}</span>
          <span>
            <span class="brand-name">VoxVisor</span><br />
            <span class="brand-sub">${t('Run locally in the browser')}</span>
          </span>
        </a>
        <label class="locale-picker">
          <span>${t('Language')}</span>
          <select id="locale-select" aria-label="${t('Language')}">
            ${(Object.keys(LOCALE_LABELS) as Locale[])
              .map((code) => `<option value="${code}"${code === locale ? ' selected' : ''}>${LOCALE_LABELS[code]}</option>`)
              .join('')}
          </select>
        </label>
        <nav class="nav" aria-label="${t('Areas')}">
          ${NAV.map((item) => `<a href="#/${item.route}" data-nav="${item.route}">${icon(item.icon)}<span>${t(item.labelKey)}</span></a>`).join('')}
        </nav>
        <div class="side-status" aria-live="polite">
          <div class="chip-row"><span class="dot" id="side-mic-dot"></span><span id="side-mic-text">${t('Microphone off')}</span></div>
          <div class="chip-row"><span class="dot" id="side-stt-dot"></span><span id="side-stt-text">${t('STT not loaded')}</span></div>
          <div class="chip-row"><span class="dot" id="side-tts-dot"></span><span id="side-tts-text">${t('TTS not loaded')}</span></div>
          <div class="chip-row"><span class="dot" id="side-wake-dot"></span><span id="side-wake-text">${t('Wake: no model')}</span></div>
          <div class="chip-row"><span class="dot" id="side-vision-dot"></span><span id="side-vision-text">${t('Vision: camera off')}</span></div>
        </div>
        <div class="side-note">${t('Audio, transcription and synthesis stay local. Only the optional agent forwarding leaves the browser.')}</div>
      </aside>
      <div class="main-col">
        ${demoBanner}
        <main class="main" id="main"></main>
      </div>
    </div>
  `;
  mainEl = appRoot.querySelector<HTMLElement>('#main')!;
  const localeSelect = appRoot.querySelector<HTMLSelectElement>('#locale-select')!;
  localeSelect.addEventListener('change', () => setLocale(localeSelect.value as Locale));
}

function setChip(id: string, state: 'off' | 'on' | 'busy' | 'live', text: string): void {
  const dot = document.getElementById(`side-${id}-dot`);
  const label = document.getElementById(`side-${id}-text`);
  if (dot) dot.className = `dot${state === 'off' ? '' : ` ${state}`}`;
  if (label && label.textContent !== text) label.textContent = text;
}

function syncSidebar(): void {
  const state = app.dictation.getState();
  if (state.phase === 'listening') setChip('mic', 'live', t('Dictation active'));
  else if (state.listeningEnabled) setChip('mic', 'on', t('Microphone on'));
  else setChip('mic', 'off', t('Microphone off'));

  if (app.sttLoading) setChip('stt', 'busy', t('STT loading …'));
  else if (app.stt.loadedModel) {
    const label = app.sttModelsForLanguage(app.stt.loadedModel.languages[0]).find((m) => m.id === app.stt.loadedModel?.id)?.label ?? app.stt.loadedModel.id;
    setChip('stt', 'on', `STT: ${label.split(' (')[0]}`);
  } else setChip('stt', 'off', t('STT not loaded'));

  if (app.ttsState.busy) setChip('tts', 'busy', t('TTS synthesizing …'));
  else if (app.ttsReady) setChip('tts', 'on', t('TTS ready'));
  else setChip('tts', 'off', t('TTS not loaded'));

  const start = Boolean(app.wakeModelData.start);
  const stop = Boolean(app.wakeModelData.stop);
  setChip('wake', start || stop ? 'on' : 'off', t('Wake: Start {start} · Stop {stop}', { start: start ? '✓' : '–', stop: stop ? '✓' : '–' }));

  const vision = app.vision.getState();
  setChip(
    'vision',
    vision.running ? 'live' : vision.loading ? 'busy' : 'off',
    vision.running ? t('Vision: camera on') : vision.loading ? t('Vision: loading …') : t('Vision: camera off'),
  );
}

function renderRoute(): void {
  const route = currentRoute();
  if (activeView) {
    activeView.destroy();
    activeView.el.remove();
    activeView = null;
  }
  const view = routes[route](app);
  activeView = view;
  mainEl.innerHTML = '';
  mainEl.append(view.el);
  document.querySelectorAll<HTMLAnchorElement>('.nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === route);
    if (link.dataset.nav === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  window.scrollTo({ top: 0 });
  syncSidebar();
}

renderShell();
installGlobalApi(app);
app.subscribe(syncSidebar);
onLocaleChange(() => {
  renderShell();
  renderRoute();
});
window.addEventListener('hashchange', renderRoute);
renderRoute();
void app.init();
