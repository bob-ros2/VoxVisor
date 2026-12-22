import type { App } from '../app';
import { correctForwardUrlMismatch, forwardTransportLabel, type ForwardTransport } from '../agent/adapter';
import { chatCompletionsUrl } from '../agent/llm';
import { normalizeBridgeBase } from '../agent/voicehub';
import { t } from '../i18n';
import { formatClock, icon } from './dom';
import type { View } from './view';

export function createAgentView(app: App): View {
  const el = document.createElement('div');
  el.className = 'view';
  el.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">${t('Agent connection')}</p>
        <h1>${t('Agent')}</h1>
        <p class="lede">${t('Forward finished transcripts from the browser: directly to an LLM, through a VoiceHub-compatible hub to an agent listener, via HTTP POST or WebSocket. A built-in fake LLM is available for demos.')}</p>
      </div>
    </header>

    <div class="panel">
      <h2>${icon('send')} ${t('Transport & target')}</h2>
      <div class="transport-grid">
        <label class="transport-option">
          <input type="radio" name="transport" value="demo" />
          <div><strong>${t('Demo LLM (fake)')}</strong><span>${t('Local fake reply, clearly labelled. No network request – ideal for the static GitHub Pages demo.')}</span></div>
        </label>
        <label class="transport-option">
          <input type="radio" name="transport" value="llm" />
          <div><strong>${t('LLM (OpenAI-compatible)')}</strong><span>${t('Directly from the browser to an OpenAI-compatible server (CORS must allow it).')}</span></div>
        </label>
        <label class="transport-option">
          <input type="radio" name="transport" value="voicehub" />
          <div><strong>${t('VoiceHub → agent (SSE)')}</strong><span>${t('POST /v1/stt to a VoiceHub-compatible hub; the pi/omp listener receives transcripts via SSE.')}</span></div>
        </label>
        <label class="transport-option">
          <input type="radio" name="transport" value="http" />
          <div><strong>HTTP POST</strong><span>${t('Generic text-in API with optional Bearer token.')}</span></div>
        </label>
        <label class="transport-option">
          <input type="radio" name="transport" value="websocket" />
          <div><strong>WebSocket</strong><span>${t('JSON frames to a WS endpoint.')}</span></div>
        </label>
        <label class="transport-option">
          <input type="radio" name="transport" value="none" />
          <div><strong>${t('Deactivated')}</strong><span>${t('Transcripts stay local only.')}</span></div>
        </label>
      </div>

      <div class="field-grid two" id="endpoint-fields">
        <div class="field" id="endpoint-field">
          <label for="agent-endpoint">${t('Endpoint URL')}</label>
          <input id="agent-endpoint" type="url" placeholder="https://…/text-in" autocomplete="off" />
          <span class="hint" id="endpoint-hint"></span>
        </div>
        <div class="field" id="token-field">
          <label for="agent-token">${t('Bearer token (optional)')}</label>
          <input id="agent-token" type="password" placeholder="${t('Token')}" autocomplete="off" />
          <span class="hint">${t('Sent as Authorization: Bearer …')}</span>
        </div>
      </div>
      <div id="endpoint-warning" class="alert alert-warn mt-8 hidden">${icon('alert')}<span id="endpoint-warning-text"></span><button type="button" id="endpoint-fix" class="btn btn-sm"></button></div>

      <div id="llm-config" class="hidden">
        <div class="field-grid">
          <div class="field">
            <label for="llm-base-url">${t('LLM base URL')}</label>
            <input id="llm-base-url" type="url" placeholder="http://localhost:8000/v1" autocomplete="off" />
            <span class="hint">${t('OpenAI-compatible: …/v1/chat/completions and …/v1/models. The browser connects directly to the server, so CORS must be enabled.')}</span>
          </div>
          <div class="field">
            <label for="llm-model">${t('Model')}</label>
            <input id="llm-model" type="text" placeholder="model-name" autocomplete="off" />
            <span class="hint" id="llm-model-hint">${t('Must match the server model ID.')}</span>
          </div>
          <div class="field">
            <label for="llm-max-tokens">${t('Max tokens')}</label>
            <input id="llm-max-tokens" type="number" min="16" max="8192" step="16" />
            <span class="hint">${t('Includes reasoning tokens for thinking models.')}</span>
          </div>
          <div class="field span-all">
            <label for="llm-system-prompt">${t('System prompt')}</label>
            <textarea id="llm-system-prompt" rows="2" placeholder="${t('You are a helpful assistant …')}"></textarea>
          </div>
        </div>
        <label class="row-gap small mt-8" style="cursor:pointer">
          <input type="checkbox" id="llm-disable-thinking" />
          <span>${t('Disable thinking/reasoning (faster, avoids empty answers with reasoning models)')}</span>
        </label>
        <label class="row-gap small mt-8" style="cursor:pointer">
          <input type="checkbox" id="llm-autospeak" />
          <span>${t('Read LLM answers aloud automatically (local TTS)')}</span>
        </label>
      </div>

      <div id="voicehub-config" class="hidden">
        <div class="field-grid two">
          <div class="field">
            <label for="voicehub-base">${t('Bridge path (VoxVisor → hub)')}</label>
            <input id="voicehub-base" type="text" placeholder="/api/voicehub" autocomplete="off" />
            <span class="hint">${t('Same-origin proxy of the VoxVisor server to the hub configured by VOICEHUB_URL. VOICEHUB_TOKEN is read server-side from the environment and never reaches the browser.')}</span>
          </div>
          <div class="field">
            <span class="label">${t('Hub status')}</span>
            <div id="voicehub-status-box" class="voicehub-status"></div>
          </div>
        </div>
        <p class="inline-note mt-8">${t('Sends POST /v1/stt with {"text":"…","source":"voxvisor"}. The hub fans out the transcript via SSE /v1/stt/stream to all connected agents – the bundled pi/omp extension injects it as a user message into the session. The status shows how many listeners (SSE consumers) are connected.')}</p>
      </div>

      <div class="row-between mt-12">
        <label class="row-gap small" style="cursor:pointer">
          <input type="checkbox" id="agent-auto" />
          <span>${t('Send finished dictations automatically')}</span>
        </label>
        <button id="agent-test" class="btn">${icon('send')}<span>${t('Test connection')}</span></button>
      </div>
      <div id="agent-test-result" class="alert mt-12 hidden">${icon('alert')}<span></span></div>
      <pre class="code-block" id="agent-payload"></pre>
    </div>

    <div class="panel hidden" id="llm-chat-panel">
      <div class="row-between">
        <h2>${icon('send')} ${t('LLM chat')}</h2>
        <button id="llm-clear" class="btn btn-sm btn-ghost">${icon('copy')}<span>${t('Clear history')}</span></button>
      </div>
      <div id="llm-error" class="alert alert-error hidden">${icon('alert')}<span id="llm-error-text"></span></div>
      <div id="llm-messages" class="chat-list" aria-live="polite"></div>
      <div class="chat-input-row">
        <textarea id="llm-input" rows="2" placeholder="${t('Message to the LLM … (Enter sends, Shift+Enter adds a line break)')}"></textarea>
        <button id="llm-send" class="btn btn-primary">${icon('send')}<span>${t('Send')}</span></button>
      </div>
      <p class="inline-note mt-8">${t('History stays local in this tab. A finished dictation is sent automatically as a user message when auto-send is active; the answer appears here.')}</p>
    </div>

    <div class="panel">
      <h2>${icon('hub')} ${t('Adapter interface')}</h2>
      <p class="inline-note">${t('The adapters (VoxVisorAdapter in src/agent/) mirror VoiceHub-v1 semantics:')}</p>
      <div class="table-wrap mt-8">
      <table class="adapter-table">
        <thead><tr><th>${t('Transport')}</th><th>${t('Target / protocol')}</th><th>${t('Payload / behavior')}</th></tr></thead>
        <tbody>
          <tr><td><strong>${t('Demo LLM (fake)')}</strong></td><td>${t('Local browser only')}</td><td>${t('Clearly labelled fake answer; no network request')}</td></tr>
          <tr><td><strong>${t('LLM (OpenAI-compatible)')}</strong></td><td>${t('Browser → POST {base}/chat/completions', { base: '{base}' })}</td><td><code>{"model":"model-name","messages":[…],"stream":true,…}</code> · ${t('answer is streamed and optionally read aloud')}</td></tr>
          <tr><td><strong>${t('VoiceHub → agent (SSE)')}</strong></td><td>${t('Browser → bridge → POST /v1/stt; hub → SSE /v1/stt/stream → agent listener')}</td><td><code>{"text":"…","source":"voxvisor"}</code>; ${t('broadcast to all SSE consumers; the bridge injects the token')}</td></tr>
          <tr><td>HTTP POST</td><td>${t('Browser → POST {endpoint}', { endpoint: '{endpoint}' })}</td><td><code>{"type":"transcript","text":"…","ts":…,"source":"voxvisor","language":"de","final":true}</code></td></tr>
          <tr><td>WebSocket</td><td>${t('Browser → ws://…')}</td><td>${t('same event payload, one JSON object per frame')}</td></tr>
        </tbody>
      </table>
      </div>
    </div>

    <div class="panel">
      <h2>${icon('copy')} ${t('Dispatch log')}</h2>
      <div id="dispatch-list" class="list"></div>
    </div>
  `;

  const $ = <T extends HTMLElement | HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement | HTMLSelectElement>(
    selector: string,
  ) => el.querySelector<T>(selector)!;

  const radioInputs = Array.from(el.querySelectorAll<HTMLInputElement>('input[name="transport"]'));
  const endpointFields = $<HTMLDivElement>('#endpoint-fields');
  const endpointInput = $<HTMLInputElement>('#agent-endpoint');
  const endpointHint = $<HTMLSpanElement>('#endpoint-hint');
  const endpointWarning = $<HTMLDivElement>('#endpoint-warning');
  const endpointWarningText = $<HTMLSpanElement>('#endpoint-warning-text');
  const endpointFixBtn = $<HTMLButtonElement>('#endpoint-fix');
  const tokenField = $<HTMLDivElement>('#token-field');
  const tokenInput = $<HTMLInputElement>('#agent-token');
  const llmConfig = $<HTMLDivElement>('#llm-config');
  const llmBaseUrl = $<HTMLInputElement>('#llm-base-url');
  const llmModel = $<HTMLInputElement>('#llm-model');
  const llmMaxTokens = $<HTMLInputElement>('#llm-max-tokens');
  const llmSystemPrompt = $<HTMLTextAreaElement>('#llm-system-prompt');
  const llmAutoSpeak = $<HTMLInputElement>('#llm-autospeak');
  const llmDisableThinking = $<HTMLInputElement>('#llm-disable-thinking');
  const voicehubConfig = $<HTMLDivElement>('#voicehub-config');
  const voicehubBase = $<HTMLInputElement>('#voicehub-base');
  const voicehubStatusBox = $<HTMLDivElement>('#voicehub-status-box');
  const autoInput = $<HTMLInputElement>('#agent-auto');
  const testBtn = $<HTMLButtonElement>('#agent-test');
  const testResult = $<HTMLDivElement>('#agent-test-result');
  const payloadBlock = $<HTMLPreElement>('#agent-payload');
  const dispatchList = $<HTMLDivElement>('#dispatch-list');
  const llmChatPanel = $<HTMLDivElement>('#llm-chat-panel');
  const llmErrorBox = $<HTMLDivElement>('#llm-error');
  const llmErrorText = $<HTMLSpanElement>('#llm-error-text');
  const llmMessagesBox = $<HTMLDivElement>('#llm-messages');
  const llmInput = $<HTMLTextAreaElement>('#llm-input');
  const llmSendBtn = $<HTMLButtonElement>('#llm-send');
  const llmClearBtn = $<HTMLButtonElement>('#llm-clear');

  let lastDispatchKey = '';
  let lastLlmKey = '';
  let lastVoicehubKey = '';
  let lastPayload = '';
  let testRunning = false;
  let testMessage: { status: 'ok' | 'error' | 'info'; text: string } | null = null;
  let statusTimer = 0;

  const renderVoiceHubStatus = () => {
    const key = JSON.stringify([
      app.voicehubStatusBusy,
      app.voicehubStatusError,
      app.voicehubStatus,
    ]);
    if (key === lastVoicehubKey) return;
    lastVoicehubKey = key;
    voicehubStatusBox.innerHTML = '';
    if (app.voicehubStatusBusy && !app.voicehubStatus) {
      voicehubStatusBox.textContent = t('Checking VoiceHub status …');
      return;
    }
    if (app.voicehubStatusError) {
      const err = document.createElement('div');
      err.className = 'voicehub-line err';
      err.textContent = app.voicehubStatusError;
      voicehubStatusBox.append(err);
      return;
    }
    const status = app.voicehubStatus;
    if (!status) {
      voicehubStatusBox.textContent = t('Not checked yet – click “Check hub status”.');
      return;
    }
    const line = (label: string, value: string, tone = '') => {
      const row = document.createElement('div');
      row.className = `voicehub-line ${tone}`.trim();
      const l = document.createElement('span');
      l.textContent = label;
      const v = document.createElement('strong');
      v.textContent = value;
      row.append(l, v);
      voicehubStatusBox.append(row);
    };
    line(t('Agent listeners (SSE)'), t('{count} connected', { count: status.consumers }), status.consumers >= 1 ? 'ok' : 'warn');
    line(
      t('Voice input'),
      status.voxAgeS === null ? t('no heartbeat') : t('{seconds} s ago', { seconds: status.voxAgeS.toFixed(1) }),
      status.voxAgeS !== null && status.voxAgeS < 60 ? 'ok' : 'warn',
    );
    if (status.ttsSubscribers !== null) {
      line(t('TTS subscribers'), t('{count} connected', { count: status.ttsSubscribers }), status.ttsSubscribers >= 1 ? 'ok' : 'warn');
    }
    line(t('Transcript buffer'), t('{count} events', { count: status.buffered }));
    if (status.last) {
      const last = document.createElement('div');
      last.className = 'voicehub-last';
      last.textContent = t('Last (#{id}, {source}): “{text}”', {
        id: status.last.id,
        source: status.last.source ?? '?',
        text: status.last.text,
      });
      voicehubStatusBox.append(last);
    }
  };

  const appendChatMessage = (role: 'user' | 'assistant', text: string, streaming = false) => {
    const item = document.createElement('div');
    item.className = `chat-msg ${role}${streaming ? ' streaming' : ''}`;
    const roleEl = document.createElement('div');
    roleEl.className = 'role';
    roleEl.textContent =
      role === 'user'
        ? t('You (transcript)')
        : app.settings.forward.transport === 'demo'
          ? t('Demo LLM (fake)')
          : 'LLM';
    const content = document.createElement('div');
    content.className = 'content';
    content.textContent = text;
    item.append(roleEl, content);
    if (role === 'assistant' && !streaming && text) {
      const actions = document.createElement('div');
      actions.className = 'chat-actions';
      const speak = document.createElement('button');
      speak.className = 'btn btn-sm btn-ghost';
      speak.innerHTML = `${icon('speaker')}<span>${t('Read aloud')}</span>`;
      speak.addEventListener('click', () => {
        void app.speakTts(text);
      });
      actions.append(speak);
      item.append(actions);
    }
    llmMessagesBox.append(item);
  };

  const renderLlmChat = () => {
    const streamingText = app.llmBusy ? app.llmStreamText : '';
    const key = JSON.stringify([
      app.llmMessages.map((m) => [m.id, m.role, m.text]),
      app.llmBusy,
      streamingText,
      Math.max(0, app.llmStreamReasoning.length),
      app.llmError,
    ]);
    if (key !== lastLlmKey) {
      lastLlmKey = key;
      const stickToBottom =
        llmMessagesBox.scrollHeight - llmMessagesBox.scrollTop - llmMessagesBox.clientHeight < 80 || app.llmBusy;
      llmMessagesBox.innerHTML = '';
      if (!app.llmMessages.length && !app.llmBusy) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = t('No messages yet. Write something or finish a dictation.');
        llmMessagesBox.append(empty);
      }
      for (const message of app.llmMessages) appendChatMessage(message.role, message.text);
      if (app.llmBusy) {
        if (streamingText) appendChatMessage('assistant', streamingText, true);
        else {
          const thinking = document.createElement('div');
          thinking.className = 'chat-msg assistant streaming';
          const role = document.createElement('div');
          role.className = 'role';
          role.textContent = app.settings.forward.transport === 'demo' ? t('Demo LLM (fake)') : 'LLM';
          const content = document.createElement('div');
          content.className = 'content typing';
          content.textContent = app.llmStreamReasoning ? t('Thinking …') : t('Waiting for answer …');
          thinking.append(role, content);
          llmMessagesBox.append(thinking);
        }
      }
      if (stickToBottom) llmMessagesBox.scrollTop = llmMessagesBox.scrollHeight;
    }
    llmErrorBox.classList.toggle('hidden', !app.llmError);
    if (app.llmError) llmErrorText.textContent = app.llmError;
    llmSendBtn.disabled = app.llmBusy || !llmInput.value.trim();
    llmSendBtn.querySelector('span:last-child')!.textContent = app.llmBusy ? t('Thinking …') : t('Send');
    llmClearBtn.disabled = app.llmBusy || (!app.llmMessages.length && !app.llmError);
  };

  const sync = () => {
    const fwd = app.settings.forward;
    const transport = fwd.transport;
    for (const radio of radioInputs) radio.checked = radio.value === transport;

    if (document.activeElement !== endpointInput) endpointInput.value = fwd.endpoint;
    if (document.activeElement !== tokenInput) tokenInput.value = fwd.token;
    if (document.activeElement !== llmBaseUrl) llmBaseUrl.value = fwd.llmBaseUrl;
    if (document.activeElement !== llmModel) llmModel.value = fwd.llmModel;
    if (document.activeElement !== llmMaxTokens) llmMaxTokens.value = String(fwd.llmMaxTokens);
    if (document.activeElement !== llmSystemPrompt) llmSystemPrompt.value = fwd.llmSystemPrompt;
    llmAutoSpeak.checked = fwd.llmAutoSpeak;
    llmDisableThinking.checked = fwd.llmDisableThinking;
    if (document.activeElement !== voicehubBase) voicehubBase.value = fwd.voicehubBase;
    autoInput.checked = fwd.autoSend;

    const generic = transport === 'http' || transport === 'websocket';
    endpointFields.classList.toggle('hidden', !generic);
    tokenField.classList.toggle('hidden', transport !== 'http');
    endpointInput.placeholder = transport === 'websocket' ? 'wss://example.com/agent' : 'https://example.com/text-in';
    endpointHint.textContent = transport === 'websocket'
      ? t('The browser opens a WebSocket connection per send and transmits one JSON object.')
      : t('The browser POSTs JSON to this URL (CORS must be allowed).');
    const mismatch = generic ? correctForwardUrlMismatch(fwd) : null;
    endpointWarning.classList.toggle('hidden', !mismatch);
    if (mismatch) {
      endpointWarningText.textContent = t('{reason} Sending switches automatically – or now:', { reason: mismatch.reason });
      endpointFixBtn.textContent =
        mismatch.transport === 'llm'
          ? t('Enable LLM')
          : mismatch.transport === 'websocket'
            ? t('Enable WebSocket')
            : t('Enable HTTP POST');
    }
    llmConfig.classList.toggle('hidden', transport !== 'llm');
    voicehubConfig.classList.toggle('hidden', transport !== 'voicehub');
    llmChatPanel.classList.toggle('hidden', transport !== 'llm' && transport !== 'demo');

    const disabled = transport === 'none';
    autoInput.disabled = disabled;
    testBtn.disabled = disabled || testRunning || (generic && !fwd.endpoint.trim());
    const testLabel = testBtn.querySelector('span:last-child')!;
    testLabel.textContent = testRunning
      ? t('Checking …')
      : transport === 'demo'
        ? t('Check demo LLM')
        : transport === 'llm'
          ? t('Check LLM')
          : transport === 'voicehub'
            ? t('Check hub status')
            : t('Test connection');

    if (testMessage) {
      testResult.className = `alert mt-12 ${testMessage.status === 'ok' ? 'alert-success' : testMessage.status === 'error' ? 'alert-error' : 'alert-info'}`;
      testResult.querySelector('span:last-child')!.textContent = testMessage.text;
    } else {
      testResult.className = 'alert mt-12 hidden';
    }

    // VoiceHub status box
    if (transport === 'voicehub') {
      if (!statusTimer) {
        statusTimer = window.setInterval(() => {
          if (!app.voicehubStatusBusy) void app.refreshVoiceHubStatus();
        }, 8000);
        if (!app.voicehubStatus && !app.voicehubStatusBusy) void app.refreshVoiceHubStatus();
      }
      renderVoiceHubStatus();
    } else if (statusTimer) {
      window.clearInterval(statusTimer);
      statusTimer = 0;
    }

    // Payload preview
    let payload = t('Forwarding is deactivated.');
    if (transport === 'demo') {
      payload = t('Demo LLM (fake) – local reply only, no network request.\n\nThe transcript is echoed in a clearly labelled fake answer.');
    } else if (transport === 'llm') {
      let endpoint = '{base}/chat/completions';
      try {
        endpoint = chatCompletionsUrl(fwd.llmBaseUrl);
      } catch {
        endpoint = '{base}/chat/completions';
      }
      const body = {
        model: fwd.llmModel || 'model-name',
        messages: [
          ...(fwd.llmSystemPrompt.trim() ? [{ role: 'system', content: fwd.llmSystemPrompt.trim() }] : []),
          { role: 'user', content: '…' },
        ],
        max_tokens: fwd.llmMaxTokens,
        stream: true,
        ...(fwd.llmDisableThinking ? { chat_template_kwargs: { enable_thinking: false } } : {}),
      };
      payload = `POST ${endpoint}\nContent-Type: application/json\n\n${JSON.stringify(body, null, 2)}`;
    } else if (transport === 'voicehub') {
      let endpoint = '/api/voicehub/v1/stt';
      try {
        endpoint = `${normalizeBridgeBase(fwd.voicehubBase)}/v1/stt`;
      } catch {
        /* default */
      }
      payload = `POST ${endpoint}\nContent-Type: application/json\nAuthorization: Bearer •••••••• (${t('injected server-side by the bridge from VOICEHUB_TOKEN')})\n\n${JSON.stringify({ text: '…', source: 'voxvisor' }, null, 2)}`;
    } else if (transport === 'websocket') {
      payload = JSON.stringify({ type: 'transcript', text: '…', ts: 0, source: 'voxvisor', language: app.settings.language, final: true }, null, 2);
    } else if (transport === 'http') {
      payload =
        `POST ${fwd.endpoint || 'https://…/text-in'}\nContent-Type: application/json${fwd.token ? '\nAuthorization: Bearer ••••••••' : ''}\n\n` +
        JSON.stringify({ type: 'transcript', text: '…', ts: 0, source: 'voxvisor', language: app.settings.language, final: true }, null, 2);
    }
    if (payload !== lastPayload) {
      lastPayload = payload;
      payloadBlock.textContent = payload;
    }

    // LLM chat (visible only in LLM mode)
    if (transport === 'llm' || transport === 'demo') renderLlmChat();

    // Dispatch log
    const key = app.dispatchLog.map((d) => `${d.id}:${d.status}:${d.detail ?? ''}`).join('|');
    if (key !== lastDispatchKey) {
      lastDispatchKey = key;
      dispatchList.innerHTML = '';
      if (!app.dispatchLog.length) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = t('No sends yet. “Test connection” or a finished dictation appears here.');
        dispatchList.append(empty);
      } else {
        for (const record of app.dispatchLog) {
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
          time.textContent = `${formatClock(record.ts)} · ${forwardTransportLabel(record.transport)}`;
          meta.append(time);
          const status = document.createElement('span');
          status.className = record.status === 'ok' ? 'ok' : record.status === 'error' ? 'err' : '';
          status.textContent =
            record.status === 'pending'
              ? t('sending …')
              : record.status === 'ok'
                ? t('delivered ✓')
                : record.status === 'skipped'
                  ? t('skipped')
                  : t('Error{detail}', { detail: record.error ? `: ${record.error}` : '' });
          meta.append(status);
          body.append(text, meta);
          if (record.detail) {
            const detail = document.createElement('div');
            detail.className = 'dispatch-detail';
            detail.textContent = record.detail;
            body.append(detail);
          }
          item.append(body);
          dispatchList.append(item);
        }
      }
    }
  };

  for (const radio of radioInputs) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      testMessage = null;
      app.updateForward({ transport: radio.value as ForwardTransport });
      if (radio.value === 'voicehub') void app.refreshVoiceHubStatus();
    });
  }

  endpointInput.addEventListener('input', () => {
    testMessage = null;
    app.updateForward({ endpoint: endpointInput.value });
  });
  endpointFixBtn.addEventListener('click', () => {
    const correction = correctForwardUrlMismatch(app.settings.forward);
    if (!correction) return;
    testMessage = { status: 'info', text: correction.reason };
    app.updateForward({
      transport: correction.transport,
      ...(correction.endpoint !== undefined ? { endpoint: correction.endpoint } : {}),
      ...(correction.llmBaseUrl !== undefined ? { llmBaseUrl: correction.llmBaseUrl } : {}),
    });
  });
  tokenInput.addEventListener('input', () => {
    app.updateForward({ token: tokenInput.value });
  });
  tokenInput.addEventListener('change', () => sync());

  llmBaseUrl.addEventListener('input', () => app.updateForward({ llmBaseUrl: llmBaseUrl.value }));
  llmModel.addEventListener('input', () => app.updateForward({ llmModel: llmModel.value }));
  llmSystemPrompt.addEventListener('input', () => app.updateForward({ llmSystemPrompt: llmSystemPrompt.value }));
  llmMaxTokens.addEventListener('change', () => {
    const parsed = Number(llmMaxTokens.value);
    const value = Number.isFinite(parsed) ? Math.max(16, Math.min(8192, Math.round(parsed))) : 512;
    llmMaxTokens.value = String(value);
    app.updateForward({ llmMaxTokens: value });
  });
  llmAutoSpeak.addEventListener('change', () => app.updateForward({ llmAutoSpeak: llmAutoSpeak.checked }));
  llmDisableThinking.addEventListener('change', () => app.updateForward({ llmDisableThinking: llmDisableThinking.checked }));
  voicehubBase.addEventListener('input', () => app.updateForward({ voicehubBase: voicehubBase.value }));
  autoInput.addEventListener('change', () => app.updateForward({ autoSend: autoInput.checked }));
  llmInput.addEventListener('input', () => renderLlmChat());
  llmInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    void sendLlmMessage();
  });

  const sendLlmMessage = async () => {
    if (app.llmBusy) return;
    const text = llmInput.value.trim();
    if (!text) return;
    llmInput.value = '';
    await app.askLlm(text);
    renderLlmChat();
  };

  llmSendBtn.addEventListener('click', () => void sendLlmMessage());
  llmClearBtn.addEventListener('click', () => app.clearLlmChat());

  testBtn.addEventListener('click', async () => {
    const transport = app.settings.forward.transport;
    testRunning = true;
    testMessage = { status: 'info', text: t('Testing connection …') };
    sync();
    try {
      if (transport === 'llm' || transport === 'demo') {
        const result = await app.checkLlmConnection();
        testMessage = { status: result.ok ? 'ok' : 'error', text: result.message };
      } else if (transport === 'voicehub') {
        const status = await app.refreshVoiceHubStatus();
        if (status) {
          const parts = [
            t('VoiceHub reachable ✓'),
            t('{count} agent listeners (SSE) connected{mark}', {
              count: status.consumers,
              mark: status.consumers < 1 ? ' ⚠' : '',
            }),
          ];
          if (status.voxAgeS !== null) {
            parts.push(t('Voice heartbeat {seconds} s ago', { seconds: status.voxAgeS.toFixed(1) }));
          }
          testMessage = { status: status.consumers >= 1 ? 'ok' : 'info', text: parts.join(' · ') };
        } else {
          testMessage = { status: 'error', text: app.voicehubStatusError || t('VoiceHub not reachable.') };
        }
      } else {
        const record = await app.forwardTranscript(t('VoxVisor connection test'), app.settings.language);
        if (record.status === 'ok') testMessage = { status: 'ok', text: t('Connection test delivered successfully ✓') };
        else {
          testMessage = {
            status: 'error',
            text: t('Connection test failed: {error}', { error: record.error ?? t('unknown error') }),
          };
        }
      }
    } catch (err) {
      testMessage = {
        status: 'error',
        text: t('Connection test failed: {error}', { error: err instanceof Error ? err.message : String(err) }),
      };
    }
    testRunning = false;
    sync();
  });

  const unsubscribe = app.subscribe(sync);
  sync();
  return {
    el,
    destroy() {
      unsubscribe();
      if (statusTimer) window.clearInterval(statusTimer);
      statusTimer = 0;
    },
  };
}
