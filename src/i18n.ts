// Lightweight internationalization: English strings in code are the source
// language; the German dictionaries translate them at runtime.
import { DE_EXTRA } from './i18n.de';
import { migrateLegacyLocalStorage } from './storage-migration';

export type Locale = 'en' | 'de';

const STORAGE_KEY = 'voxvisor.locale.v1';
migrateLegacyLocalStorage();

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  de: 'Deutsch',
};

function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'de') return saved;
  } catch {
    /* storage unavailable */
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language : 'en';
  return browser.toLowerCase().startsWith('de') ? 'de' : 'en';
}

let currentLocale: Locale = detectLocale();
const listeners = new Set<() => void>();

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  if (locale === currentLocale) return;
  currentLocale = locale;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
  document.documentElement.lang = locale;
  for (const listener of listeners) listener();
}

export function onLocaleChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

// German translations keyed by the English source string.
const DE: Record<string, string> = {
  // Shell / navigation
  'Overview': 'Übersicht',
  'Dictation': 'Diktat',
  'Speech': 'Sprache',
  'Training': 'Training',
  'Vision': 'Vision',
  'Agent': 'Agent',
  'Areas': 'Bereiche',
  'Run locally in the browser': 'Lokal im Browser',
  'Audio, transcription and synthesis stay local. Only the optional agent forwarding leaves the browser.':
    'Audio, Transkription und Synthese laufen lokal. Nur die optionale Agent-Weiterleitung verlässt den Browser.',
  'Microphone off': 'Mikrofon aus',
  'Microphone on': 'Mikrofon an',
  'Dictation active': 'Diktat aktiv',
  'STT not loaded': 'STT nicht geladen',
  'STT loading …': 'STT lädt …',
  'TTS not loaded': 'TTS nicht geladen',
  'TTS synthesizing …': 'TTS synthetisiert …',
  'TTS ready': 'TTS bereit',
  'Wake: no model': 'Wake: kein Modell',
  'Wake: Start {start} · Stop {stop}': 'Wake: Start {start} · Stopp {stop}',
  'Vision: camera off': 'Vision: Kamera aus',
  'Vision: camera on': 'Vision: Kamera an',
  'Vision: loading …': 'Vision: lädt …',
  'Language': 'Sprache',
  'Demo mode: fake LLM, no backend required. VoiceHub and the mini hub are optional.':
    'Demo-Modus: Dummy-LLM, kein Backend nötig. VoiceHub und der Mini-Hub sind optional.',
  'Demo LLM (fake)': 'Demo-LLM (Dummy)',
  'Demo mode is active. The chat uses a fake LLM that never leaves the browser; all other features still run locally.':
    'Demo-Modus aktiv. Der Chat nutzt ein Dummy-LLM, das den Browser nie verlässt; alle anderen Funktionen laufen weiterhin lokal.',

  // Common
  'Open →': 'Öffnen →',
  'Copy': 'Kopieren',
  'Copied ✓': 'Kopiert ✓',
  'Copy failed': 'Kopieren fehlgeschlagen',
  'Read aloud (TTS)': 'Vorlesen (TTS)',
  'Read aloud': 'Vorlesen',
  'Delete': 'Löschen',
  'Play': 'Abspielen',
  'Stop': 'Stopp',
  'Send': 'Senden',
  'Cancel': 'Abbrechen',
  'Save': 'Speichern',
  'Error': 'Fehler',
  'Loading …': 'Lädt …',
  'Ready.': 'Bereit.',
  'Ready': 'bereit',
  'on': 'an',
  'off': 'aus',
  'live': 'live',
  'auto': 'auto',
  'unknown': 'unbekannt',
  'Unknown': 'Unbekannt',
  'Yes': 'Ja',
  'No': 'Nein',
  'German': 'Deutsch',
  'English': 'Englisch',
  'de': 'Deutsch',
  'en': 'Englisch',
  'Female': 'Weiblich',
  'Male': 'Männlich',
  'Neutral': 'Neutral',
  'All': 'Alle',
  'none': 'deaktiviert',
  'deactivated': 'deaktiviert',
  'Keyword': 'Keyword',
  'Positive': 'Positiv',
  'Negative': 'Negativ',
  'Background': 'Hintergrund',
  'Microphone': 'Mikrofon',
  'LLM': 'LLM',

  // Overview
  'Local speech hub': 'Lokaler Sprach-Hub',
  'Speech-to-Text, Text-to-Speech, wake-word training, vision and agent forwarding – in your browser. Only the VoiceHub transport needs the local bridge proxy; no cloud, no audio uploads.':
    'Speech-to-Text, Text-to-Speech, Wake-Word-Training, Vision und Agent-Weiterleitung – im Browser. Nur der VoiceHub-Transport braucht den lokalen Bridge-Proxy; keine Cloud, keine Audio-Uploads.',
  '● 100% local': '● 100 % lokal',
  'Flow': 'Ablauf',
  'Start word': 'Start-Wort',
  '“{keyword}” or a trained model starts dictation.': '„{keyword}“ oder ein trainiertes Modell startet das Diktat.',
  'Live transcript': 'Live-Transkript',
  'While you speak, text appears immediately in the browser.': 'Während du sprichst, erscheint der Text sofort im Browser.',
  'Stop word': 'Stopp-Wort',
  '“{keyword}” stops recording and shows the full text.': '„{keyword}“ beendet die Aufnahme und zeigt den ganzen Text.',
  'To agent': 'An Agent',
  'Optionally forward via HTTP POST, WebSocket, LLM or the local hub.': 'Optional per HTTP-POST, WebSocket, LLM oder lokalen Hub weiterleiten.',
  'Start word, live transcription with small in-browser models, stop word and finished text to copy or send.':
    'Start-Wort, Live-Transkription mit kleinen In-Browser-Modellen, Stopp-Wort und fertiger Text zum Kopieren oder Senden.',
  'Text-to-speech with Kale Nano (DE/EN) and Voca64 – choose voices by language and gender, audio is generated right in the browser.':
    'Text-to-Speech mit Kale Nano (DE/EN) und Voca64 – Stimmen nach Sprache und Geschlecht wählbar, Audio direkt im Browser erzeugt.',
  'Train your own wake words locally: record examples or generate synthetic ones, train a small model, test and save it.':
    'Eigene Wake-Words lokal trainieren: Beispiele aufnehmen oder synthetisch erzeugen, kleines Modell trainieren, testen und speichern.',
  'Webcam analysis directly in the browser: objects, hand gestures, face recognition with custom names, expression, gaze direction and pixelation of unknown faces.':
    'Webcam-Analyse direkt im Browser: Objekte, Handgesten, Gesichtserkennung mit eigenen Namen, Ausdruck, Blickrichtung und Verpixelung unbekannter Gesichter.',
  'Send finished transcripts to a text-in API (HTTP POST), a WebSocket, an OpenAI-compatible LLM or a VoiceHub-compatible hub.':
    'Fertige Transkripte an eine Text-in-API (HTTP POST), einen WebSocket, ein OpenAI-kompatibles LLM oder einen VoiceHub-kompatiblen Hub senden.',
  'How it works': 'So läuft es ab',
  'Speech in': 'Sprache rein',
  'The microphone is captured at 16 kHz. A VAD detects speech; Whisper or Moonshine transcribe locally in a web worker. Only forwarding leaves the browser – and only when you enable it.':
    'Das Mikrofon wird mit 16 kHz aufgenommen. Ein VAD erkennt Sprache; Whisper oder Moonshine transkribieren lokal in einem Web Worker. Nur die Weiterleitung verlässt den Browser – und auch das nur, wenn du sie aktivierst.',
  'Speech out': 'Sprache raus',
  'TTS uses the open Fraunhofer IEM models Kale Nano DE/EN and Voca64 (Apache-2.0) with normalizer, phonemizer and ONNX inference entirely in the browser. Models are downloaded on first use and cached locally.':
    'TTS nutzt die offenen Fraunhofer-IEM-Modelle Kale Nano DE/EN und Voca64 (Apache-2.0) mit Normalizer, Phonemizer und ONNX-Inferenz komplett im Browser. Die Modelle werden beim ersten Gebrauch heruntergeladen und lokal gecacht.',
  'Custom keywords': 'Eigene Keywords',
  'In transcript mode any typed phrase works as start/stop word. For fast, low-power detection, train a small log-mel MLP in the Training tab from your own recordings and optional synthetic TTS voices.':
    'Im Transkript-Modus genügt eine eingegebene Phrase als Start-/Stopp-Wort. Für schnelle, stromsparende Erkennung trainierst du im Training-Tab ein kleines Log-Mel-MLP aus eigenen Aufnahmen und optional synthetischen TTS-Stimmen.',
  'Dictation is running – text appears live': 'Diktat läuft – Text erscheint live',
  'Microphone on · {mode}': 'Mikrofon an · {mode}',
  'manual start': 'manueller Start',
  'waiting for “{keyword}”': 'wartet auf „{keyword}“',
  'TTS manifest loading …': 'TTS-Manifest wird geladen …',
  '{model} · {count} voices ({lang})': '{model} · {count} Stimmen ({lang})',
  'Trained: {heads}': 'Trainiert: {heads}',
  'No keyword model trained yet': 'Noch kein Keyword-Modell trainiert',
  '{faces} faces · {objects} objects · {hands} hands': '{faces} Gesichter · {objects} Objekte · {hands} Hände',
  'Models are loading …': 'Modelle werden geladen …',
  'Models loaded · camera off': 'Modelle geladen · Kamera aus',
  'Forwarding disabled': 'Weiterleitung deaktiviert',

  // Dictation
  'Say your start word, then speak freely – the text appears live. The stop word (or the button) ends dictation and shows the full text.':
    'Sage dein Start-Wort, sprich frei – der Text erscheint live. Mit dem Stopp-Wort (oder dem Button) wird das Diktat beendet und der vollständige Text angezeigt.',
  'Enable microphone': 'Mikrofon aktivieren',
  'Microphone level': 'Mikrofonpegel',
  'Trigger & model': 'Trigger & Modell',
  'Speech language': 'Sprache',
  'STT model': 'STT-Modell',
  'Start detection': 'Start-Erkennung',
  'Transcript (instant, no training)': 'Transkript (sofort, ohne Training)',
  'Wake-word model (trained)': 'Wake-Word-Modell (trainiert)',
  'Manual only (buttons)': 'Nur manuell (Buttons)',
  'e.g. Hey Hub': 'z. B. Hey Hub',
  'e.g. Stop dictation': 'z. B. Stopp Diktat',
  'Auto-stop on silence': 'Auto-Stopp bei Stille',
  'Off (stop word/button only)': 'Aus (nur per Stopp-Wort/Button)',
  'After 2 s of silence': 'Nach 2 s Stille',
  'After 3 s of silence': 'Nach 3 s Stille',
  'After 5 s of silence': 'Nach 5 s Stille',
  'Transcript': 'Transkript',
  'Enable the microphone and say your start word.': 'Aktiviere das Mikrofon und sage dein Start-Wort.',
  'Start dictation': 'Diktat starten',
  'Send to agent': 'An Agent senden',
  'Forwarding:': 'Weiterleitung:',
  'Deactivated': 'Deaktiviert',
  'VoiceHub → agent (SSE)': 'VoiceHub → Agent (SSE)',
  'LLM (OpenAI-compatible)': 'LLM (OpenAI-kompatibel)',
  'Configure target': 'Ziel konfigurieren',
  'Recent dictations': 'Letzte Diktate',
  'No dictations yet. Finished dictations appear here.': 'Noch keine Diktate. Beendete Diktate erscheinen hier.',
  'via wake word': 'per Wake-Word',
  'via start word in transcript': 'per Start-Wort im Transkript',
  'sent ✓ · {transport}': 'gesendet ✓ · {transport}',
  'Sending failed{target}{error}': 'Senden fehlgeschlagen{target}{error}',
  'Answer: {answer}': 'Antwort: {answer}',
  'Model is loading …': 'Modell wird geladen …',
  'Microphone running': 'Mikrofon läuft',
  'Microphone on – waiting for start': 'Mikrofon an – warte auf Start',
  'STT model: {error}': 'STT-Modell: {error}',
  'Start word “{keyword}” is detected in the transcript. Works with any phrase without training while the microphone is active.':
    'Start-Wort „{keyword}“ wird im Transkript erkannt. Funktioniert mit jeder Phrase ohne Training, solange das Mikrofon aktiv ist.',
  'Trained wake-word model active (threshold {threshold}, keyword “{keyword}”). Detection runs continuously and very lightweight.':
    'Trainiertes Wake-Word-Modell aktiv (Schwelle {threshold}, Keyword „{keyword}“). Die Erkennung läuft kontinuierlich und sehr leichtgewichtig.',
  'No start-word model trained yet. Open “Training”, record examples and train – or use transcript mode.':
    'Noch kein Start-Word-Modell trainiert. Öffne „Training“, nimm Beispiele auf und trainiere – oder nutze den Modus „Transkript“.',
  'Manual mode: start and stop dictation with the buttons. The stop word is not evaluated.':
    'Manueller Modus: Starte und stoppe das Diktat mit den Buttons. Das Stopp-Wort im Transkript wird nicht ausgewertet.',
  'Finishing …': 'Abschluss …',
  'Microphone off – enable it above to dictate via start word.': 'Mikrofon aus – aktiviere es oben, um per Start-Wort zu diktieren.',
  'Waiting for “{keyword}” …': 'Warte auf „{keyword}“ …',
  'Waiting for wake word “{keyword}” …': 'Warte auf Wake-Word „{keyword}“ …',
  'No start-word model trained – train one in the Training tab or switch mode.': 'Kein Start-Word-Modell trainiert – bitte im Training-Tab trainieren oder Modus wechseln.',
  'Ready – start dictation manually below.': 'Bereit – starte das Diktat unten manuell.',
  'Listening – speak now.': 'Höre zu – sprich jetzt.',
  ' · transcribing …': ' · transkribiere …',
  'Press “Start dictation” and speak.': 'Drücke „Diktat starten“ und sprich.',
  'Say “{keyword}” and then speak freely.': 'Sage „{keyword}“ und sprich danach frei.',
  'Finishing up …': 'Schließe ab …',
  'Stop & finish': 'Stopp & fertig',
  'deactivated – choose or configure a target above': 'deaktiviert – oben Ziel wählen oder konfigurieren',
  ' · {count} agent listeners connected': ' · {count} Agent-Listener verbunden',
  'Send to LLM': 'An LLM senden',
  'Send to omp': 'An omp senden',
  'No transport active. Pick a target under “Forwarding” above (e.g. “VoiceHub → agent (SSE)” or “LLM (OpenAI-compatible)”).':
    'Kein Transport aktiv. Bitte oben bei „Weiterleitung“ ein Ziel wählen (z. B. „VoiceHub → Agent (SSE)“ oder „LLM (OpenAI-kompatibel)“).',
  'No transport active': 'Kein Transport aktiv',
  'Sending …': 'Sende …',
  ' · Answer: {answer}': ' · Antwort: {answer}',
  ' · transcript delivered': ' · Transkript zugestellt',
  'Sent to {label} ✓{answer}': 'An {label} gesendet ✓{answer}',
  'Sending via {target} failed{error} Check the target above or in the Agent tab.': 'Senden über {target} fehlgeschlagen{error} Ziel oben oder im Agent-Tab prüfen.',
  'Sent ✓': 'Gesendet ✓',
  'Sending failed': 'Senden fehlgeschlagen',
};

export function translate(english: string, locale: Locale, params?: Record<string, string | number>): string {
  const translated = locale === 'de' ? (DE[english] ?? DE_EXTRA[english] ?? english) : english;
  return interpolate(translated, params);
}

export function t(english: string, params?: Record<string, string | number>): string {
  return translate(english, currentLocale, params);
}
