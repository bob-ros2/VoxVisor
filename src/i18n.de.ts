// German translations (keyed by the English source strings in code).

export const DE_EXTRA: Record<string, string> = {
  // ---------- Adapter / errors ----------
  ' (OUTDATED)': ' (VERALTET)',
  ' (ws:// is blocked on an HTTPS page – use wss://)': ' (ws:// ist auf einer HTTPS-Seite blockiert – wss:// verwenden)',
  ' and reaches the positive range': ' und erreicht den Positiv-Bereich',
  'Detected a WebSocket URL – switched transport from “HTTP POST” to “WebSocket”.':
    'WebSocket-URL erkannt – Transport von „HTTP POST“ auf „WebSocket“ umgestellt.',
  'Detected a WebSocket URL – switched transport from “LLM” to “WebSocket”.':
    'WebSocket-URL erkannt – Transport von „LLM“ auf „WebSocket“ umgestellt.',
  'Detected an HTTP LLM URL – switched transport from “WebSocket” to “LLM”.':
    'HTTP-URL eines LLM erkannt – Transport von „WebSocket“ auf „LLM“ umgestellt.',
  'Detected an HTTP URL – switched transport from “WebSocket” to “HTTP POST”.':
    'HTTP-URL erkannt – Transport von „WebSocket“ auf „HTTP POST“ umgestellt.',
  'No HTTP endpoint URL configured.': 'Keine HTTP-Endpunkt-URL konfiguriert.',
  'No LLM base URL configured.': 'Keine LLM-Base-URL konfiguriert.',
  'No WebSocket URL configured.': 'Keine WebSocket-URL konfiguriert.',
  'Invalid WebSocket URL “{url}” (expected ws://… or wss://…).':
    'Ungültige WebSocket-URL „{url}“ (erwartet ws://… oder wss://…).',
  'WebSocket connection failed ({endpoint}). Is the server running, is the URL correct and does it allow connections from this page?':
    'WebSocket-Verbindung fehlgeschlagen ({endpoint}). Läuft der Server, stimmt die URL und erlaubt er Verbindungen von dieser Seite?',
  'WebSocket connection to {endpoint} closed before opening{detail}.':
    'WebSocket-Verbindung zu {endpoint} wurde vor dem Verbindungsaufbau geschlossen{detail}.',
  'WebSocket connection to {endpoint} failed{mixed}: {raw}':
    'WebSocket-Verbindung zu {endpoint} nicht möglich{mixed}: {raw}',
  'WebSocket connection to {endpoint} timed out after 6 s. Is the server running and reachable from here?':
    'WebSocket-Verbindung zu {endpoint}: Zeitüberschreitung nach 6 s. Läuft der Server und ist die URL von hier aus erreichbar?',
  'Empty transcript – nothing sent to VoiceHub.': 'Leeres Transkript – nichts an VoiceHub gesendet.',
  'VoiceHub bridge not reachable ({root}). Is the dev/preview server running with the proxy? {error}':
    'VoiceHub-Bridge nicht erreichbar ({root}). Läuft der Dev-/Preview-Server mit Proxy? {error}',
  'VoiceHub requires a valid token – check VOICEHUB_TOKEN in the server environment.':
    'VoiceHub verlangt ein gültiges Token – VOICEHUB_TOKEN in der Server-Umgebung prüfen.',
  'VoiceHub event #{id}': 'VoiceHub-Event #{id}',
  'No transport enabled.': 'Kein Transport aktiviert.',
  'LLM returned no answer.': 'LLM lieferte keine Antwort.',
  'The LLM returned no visible answer. Increase max_tokens.':
    'Der LLM lieferte keine sichtbare Antwort. max_tokens erhöhen.',
  'The LLM returned no visible answer (reasoning only or empty). Increase max_tokens or enable “Disable thinking”.':
    'Der LLM lieferte keine sichtbare Antwort (nur Reasoning oder leer). max_tokens erhöhen oder „Thinking deaktivieren“ aktivieren.',
  'Request aborted.': 'Anfrage abgebrochen.',
  'LLM reachable but reports no models (base URL {url}).':
    'LLM erreichbar, meldet aber keine Modelle (Base-URL {url}).',
  'LLM reachable · model “{model}” available · {count} model(s) available':
    'LLM erreichbar · Modell „{model}“ vorhanden · {count} Modell(e) verfügbar',
  'LLM reachable but model “{model}” is missing. Available: {models}':
    'LLM erreichbar, aber Modell „{model}“ fehlt. Verfügbar: {models}',
  'Demo LLM (fake)': 'Demo-LLM (Dummy)',
  'Demo LLM (fake) · local, no backend': 'Demo-LLM (Dummy) · lokal, kein Backend',
  'Demo LLM active (fake) – no server needed. No real model is called.':
    'Demo-LLM aktiv (Dummy) – kein Server nötig. Es wird kein echtes Modell aufgerufen.',
  'Demo LLM (fake) – no real model was called. Your transcript was “{prompt}”. Start the full local setup to connect a real OpenAI-compatible LLM or a VoiceHub-compatible hub.':
    'Demo-LLM (Dummy) – es wurde kein echtes Modell aufgerufen. Dein Transkript war „{prompt}“. Starte das vollständige lokale Setup, um ein echtes OpenAI-kompatibles LLM oder einen VoiceHub-kompatiblen Hub anzubinden.',
  'Demo LLM (fake) – local reply only, no network request.\n\nThe transcript is echoed in a clearly labelled fake answer.':
    'Demo-LLM (Dummy) – nur lokale Antwort, keine Netzwerkanfrage.\n\nDas Transkript wird in einer klar gekennzeichneten Dummy-Antwort wiedergegeben.',

  // ---------- Common / actions ----------
  'Adapter interface': 'Adapter-Schnittstelle',
  'Agent connection': 'Agent-Anbindung',
  'Agent listeners (SSE)': 'Agent-Listener (SSE)',
  'Bearer token (optional)': 'Bearer-Token (optional)',
  'Bridge path (VoxVisor → hub)': 'Bridge-Pfad (VoxVisor → Hub)',
  'Camera & local detection': 'Kamera & lokale Erkennung',
  'Camera access is not available in this context (HTTPS or localhost required).':
    'Kamerazugriff ist in diesem Kontext nicht verfügbar (HTTPS oder localhost nötig).',
  'Camera active': 'Kamera aktiv',
  'Camera is off': 'Kamera ist aus',
  'Cancelled.': 'Abgebrochen.',
  'Check LLM': 'LLM prüfen',
  'Check demo LLM': 'Demo-LLM prüfen',
  'Check hub status': 'Hub-Status prüfen',
  'Checking VoiceHub status …': 'Frage VoiceHub-Status ab …',
  'Checking …': 'Prüfe …',
  'Clear history': 'Verlauf leeren',
  'Clearly labelled fake answer; no network request': 'Klar gekennzeichnete Dummy-Antwort; keine Netzwerkanfrage',
  'Connection test delivered successfully ✓': 'Verbindungstest erfolgreich zugestellt ✓',
  'Connection test failed: {error}': 'Verbindungstest fehlgeschlagen: {error}',
  'Delete all examples': 'Alle Beispiele löschen',
  'Delete all examples and the trained model for this keyword? Then record fresh examples.':
    'Alle Beispiele und das trainierte Modell für dieses Keyword löschen? Danach sauber neu aufnehmen.',
  'Delete model': 'Modell löschen',
  'Directly from the browser to an OpenAI-compatible server (CORS must allow it).':
    'Direkt aus dem Browser an einen OpenAI-kompatiblen Server (CORS muss erlauben).',
  'Disable thinking/reasoning (faster, avoids empty answers with reasoning models)':
    'Thinking/Reasoning deaktivieren (schneller, verhindert leere Antworten bei Reasoning-Modellen)',
  'Dispatch log': 'Dispatch-Protokoll',
  'Distance': 'Distanz',
  'Download WAV': 'WAV herunterladen',
  'Duration': 'Dauer',
  'Enable HTTP POST': 'HTTP POST aktivieren',
  'Enable LLM': 'LLM aktivieren',
  'Enable WebSocket': 'WebSocket aktivieren',
  'Endpoint URL': 'Endpunkt-URL',
  'Enroll current face': 'Aktuelles Gesicht anlernen',
  'Enrolled “{name}” ({count} example(s)).': '„{name}“ angelernt ({count} Beispiel(e)).',
  'Enrolling …': 'Lernt an …',
  'Enrollment failed.': 'Anlernen fehlgeschlagen.',
  'Error{detail}': 'Fehler{detail}',
  'Examples': 'Beispiele',
  'Examples ({count})': 'Beispiele ({count})',
  'Examples changed after training – retrain first.': 'Beispiele wurden nach dem Training geändert – erst neu trainieren.',
  'Examples could not be loaded from IndexedDB: {error}': 'Beispiele konnten nicht aus IndexedDB geladen werden: {error}',
  'Examples deleted. The trained model remains; record new examples first for a new training.':
    'Beispiele gelöscht. Das trainierte Modell bleibt bestehen; für ein neues Training zuerst neue Beispiele aufnehmen.',
  'Faces': 'Gesichter',
  'Facial expression': 'Gesichtsausdruck',
  'Features': 'Funktionen',
  'Forward finished transcripts from the browser: directly to an LLM, through a VoiceHub-compatible hub to an agent listener, via HTTP POST or WebSocket. A built-in fake LLM is available for demos.':
    'Fertige Transkripte aus dem Browser weiterleiten: direkt an ein LLM, über einen VoiceHub-kompatiblen Hub an einen Agent-Listener, per HTTP-POST oder WebSocket. Für Demos gibt es ein eingebautes Dummy-LLM.',
  'Forwarding is deactivated.': 'Weiterleitung ist deaktiviert.',
  'Gaze': 'Blick',
  'Gaze direction (estimate)': 'Blickrichtung (Schätzung)',
  'Gender': 'Geschlecht',
  'Generic text-in API with optional Bearer token.': 'Generische Text-in-API mit optionalem Bearer-Token.',
  'Gestures': 'Gesten',
  'Gestures & hands': 'Gesten & Hände',
  'Go to Dictation tab': 'Zum Diktat-Tab',
  'Hello, I am VoxVisor. Speech output runs entirely locally in your browser.':
    'Hallo, ich bin VoxVisor. Die Sprachausgabe läuft komplett lokal in deinem Browser.',
  'History stays local in this tab. A finished dictation is sent automatically as a user message when auto-send is active; the answer appears here.':
    'Der Verlauf bleibt lokal in diesem Tab. Ein beendetes Diktat wird bei aktivem Auto-Send automatisch als User-Nachricht gesendet; die Antwort erscheint hier.',
  'Hub status': 'Hub-Status',
  'Includes reasoning tokens for thinking models.': 'Inklusive Reasoning-Tokens bei Thinking-Modellen.',
  'IndexedDB could not be opened.': 'IndexedDB konnte nicht geöffnet werden.',
  'IndexedDB request failed.': 'IndexedDB-Anfrage fehlgeschlagen.',
  'IndexedDB transaction failed.': 'IndexedDB-Transaktion fehlgeschlagen.',
  'IndexedDB is not available.': 'IndexedDB ist nicht verfügbar.',
  'Inspect & fix examples': 'Beispiele prüfen & korrigieren',
  'JSON frames to a WS endpoint.': 'JSON-Frames an einen WS-Endpunkt.',
  'Keyword head': 'Keyword-Kopf',
  'Keyword phrase': 'Keyword-Phrase',
  'Keyword training': 'Keyword-Training',
  'Known faces': 'Bekannte Gesichter',
  'LLM base URL': 'LLM-Base-URL',
  'LLM chat': 'LLM-Chat',
  'Last (#{id}, {source}): “{text}”': 'Zuletzt (#{id}, {source}): „{text}“',
  'Last synthesis (normalized, phonemes)': 'Letzte Synthese (normalisiert, Phoneme)',
  'Level': 'Pegel',
  'Live test': 'Live-Test',
  'Live test running – say the keyword.': 'Live-Test läuft – sprich das Keyword.',
  'Loading face models (detection, expression, embeddings) …':
    'Lade Gesichtsmodelle (Detektion, Ausdruck, Embeddings) …',
  'Loading object and gesture recognition …': 'Lade Objekt- und Gestenerkennung …',
  'Local browser only': 'Nur lokal im Browser',
  'Local fake reply, clearly labelled. No network request – ideal for the static GitHub Pages demo.':
    'Lokale Dummy-Antwort, klar gekennzeichnet. Keine Netzwerkanfrage – ideal für die statische GitHub-Pages-Demo.',
  'Mark this example as a negative example (NOT the keyword)':
    'Dieses Beispiel als negatives Beispiel (NICHT Keyword) markieren',
  'Mark this example as a positive example (keyword)':
    'Dieses Beispiel als positives Beispiel (Keyword) markieren',
  'Max tokens': 'Max. Tokens',
  'Message to the LLM … (Enter sends, Shift+Enter adds a line break)':
    'Nachricht an das LLM … (Enter senden, Shift+Enter = Zeilenumbruch)',
  'Microphone access is not available in this context (HTTPS or localhost required).':
    'Mikrofonzugriff ist in diesem Kontext nicht verfügbar (HTTPS oder localhost nötig).',
  'Microphone stopped': 'Mikrofon gestoppt',
  'Model': 'Modell',
  'Model deleted.': 'Modell gelöscht.',
  'Model does not separate examples – fix examples and retrain first.':
    'Modell trennt die Beispiele nicht – erst Beispiele korrigieren und neu trainieren.',
  'Model is loading': 'Modell wird geladen',
  'Model not usable (at least one negative example triggers) – fix examples and retrain first.':
    'Modell nicht brauchbar (mindestens ein Negativbeispiel löst aus) – erst Beispiele korrigieren und neu trainieren.',
  'Model outdated – retrain first.': 'Modell veraltet – erst neu trainieren.',
  'Model output {score} (threshold {threshold})': 'Modell-Ausgabe {score} (Schwelle {threshold})',
  'Model trained: threshold {threshold}, validation accuracy {accuracy} %.':
    'Modell trainiert: Schwelle {threshold}, Val-Genauigkeit {accuracy} %.',
  'Model usable – recommendation for more stable detection: {items}.':
    'Modell nutzbar – Empfehlung für stabilere Erkennung: {items}.',
  'Models not loaded': 'Modelle nicht geladen',
  'Must match the server model ID.': 'Muss der Modell-ID des Servers entsprechen.',
  'Name, e.g. Alex': 'Name, z. B. Alex',
  'Negative (background / other words)': 'Negativ (Hintergrund / andere Wörter)',
  'Negative (keyword NOT spoken):': 'Negativ (Keyword NICHT gesprochen):',
  'Negative example added – retrain after changing examples.':
    'Negativbeispiel hinzugefügt – nach Beispieländerungen neu trainieren.',
  'No TTS model available for language {language}.': 'Kein TTS-Modell für Sprache {language} verfügbar.',
  'No examples recorded yet.': 'Noch keine Beispiele aufgenommen.',
  'No face detected in the current image. Point the camera at a face and try again.':
    'Kein Gesicht im aktuellen Bild erkannt. Richte die Kamera auf ein Gesicht und versuche es erneut.',
  'No faces detected.': 'Keine Gesichter erkannt.',
  'No flagged recordings.': 'Keine auffälligen Aufnahmen.',
  'No hands detected.': 'Keine Hände erkannt.',
  'No known faces yet.': 'Noch keine bekannten Gesichter.',
  'No matching TTS voice found.': 'Keine passende TTS-Stimme gefunden.',
  'No messages yet. Write something or finish a dictation.':
    'Noch keine Nachrichten. Schreibe etwas oder beende ein Diktat.',
  'No model trained for this keyword yet. Record at least 2 positive and 2 negative examples and train.':
    'Noch kein Modell für dieses Keyword trainiert. Nimm mindestens 2 positive und 2 negative Beispiele auf und trainiere.',
  'No model trained yet.': 'Noch kein Modell trainiert.',
  'No objects detected.': 'Keine Objekte erkannt.',
  'No sends yet. “Test connection” or a finished dictation appears here.':
    'Noch keine Sendungen. „Verbindung testen“ oder ein beendetes Diktat erscheint hier.',
  'No text recognized.': 'Kein Text erkannt.',
  'No trained model for this keyword.': 'Kein trainiertes Modell für dieses Keyword.',
  'No voice matches the filters': 'Keine Stimme für Filter',
  'No voice selected.': 'Keine Stimme ausgewählt.',
  'No wake model trained for “{head}”.': 'Kein Wake-Modell für „{head}“ trainiert.',
  'Normalized': 'Normalisiert',
  'Not a valid WAV file.': 'Keine gültige WAV-Datei.',
  'Not checked yet – click “Check hub status”.': 'Noch nicht geprüft – „Hub-Status prüfen“ klicken.',
  'Not in the model yet – retrain after changes.': 'Noch nicht im Modell – nach Änderungen neu trainieren.',
  'Not ready yet – examples changed since training at {time}. Click “Train model”.':
    'Noch nicht fertig – Beispiele wurden seit dem Training von {time} geändert. Klicke „Modell trainieren“.',
  'Not ready yet – record examples and click “Train model”.':
    'Noch nicht fertig – Beispiele aufnehmen und „Modell trainieren“ klicken.',
  'Not ready yet – the model does not separate examples cleanly: {reason}':
    'Noch nicht fertig – das Modell trennt die Beispiele nicht sauber: {reason}',
  'Object detection': 'Objekterkennung',
  'Objects': 'Objekte',
  'Objects, gestures, faces, expression and gaze direction – detected live via webcam, fully local in the browser. Nothing is uploaded or stored.':
    'Objekte, Gesten, Gesichter, Ausdruck und Blickrichtung – live über die Webcam erkannt, vollständig lokal im Browser. Nichts wird hochgeladen oder gespeichert.',
  'Off (all faces visible)': 'Aus (alle Gesichter sichtbar)',
  'Only PCM16 WAV is supported.': 'Nur PCM16-WAV wird unterstützt.',
  'OpenAI-compatible: …/v1/chat/completions and …/v1/models. The browser connects directly to the server, so CORS must be enabled.':
    'OpenAI-kompatibel: …/v1/chat/completions und …/v1/models. Der Browser spricht direkt mit dem Server, CORS muss erlaubt sein.',
  'Outdated: examples changed after training at {time}. All numbers and scores below describe the old model – please click “Train model”.':
    'Veraltet: Die Beispiele wurden nach dem Training von {time} geändert. Alle Zahlen und Scores unten beschreiben das alte Modell – bitte „Modell trainieren“ klicken.',
  'POST /v1/stt to a VoiceHub-compatible hub; the pi/omp listener receives transcripts via SSE.':
    'POST /v1/stt an einen VoiceHub-kompatiblen Hub; der pi/omp-Listener holt das Transkript per SSE.',
  'Payload / behavior': 'Payload / Verhalten',
  'Phonemes': 'Phoneme',
  'Pixelate all faces': 'Alle Gesichter verpixeln',
  'Pixelate faces': 'Gesichter unkenntlich machen',
  'Pixelate unknown faces only': 'Nur unbekannte Gesichter verpixeln',
  'Pixelation happens on the displayed canvas – the camera image stays in the browser.':
    'Die Verpixelung passiert direkt auf der Anzeige – die Kameraaufnahme bleibt im Browser.',
  'Playback failed: {error}': 'Abspielen fehlgeschlagen: {error}',
  'Playback running …': 'Wiedergabe läuft …',
  'Please enter a keyword phrase first.': 'Bitte zuerst eine Keyword-Phrase eingeben.',
  'Please enter a keyword phrase.': 'Bitte eine Keyword-Phrase eingeben.',
  'Please enter a name.': 'Bitte einen Namen angeben.',
  'Please enter text.': 'Bitte Text eingeben.',
  'Point the camera at a face and click “Enroll current face”. Only a 128-dimensional embedding vector is stored locally in your browser (up to 8 examples per name).':
    'Richte die Kamera auf ein Gesicht und klicke „Aktuelles Gesicht anlernen“. Gespeichert wird nur ein 128-dimensionaler Embedding-Vektor lokal in deinem Browser (pro Name bis zu 8 Beispiele).',
  'Positive (keyword spoken)': 'Positiv (Keyword gesprochen)',
  'Positive (keyword spoken):': 'Positiv (Keyword gesprochen):',
  'Positive example added – retrain after changing examples.':
    'Positivbeispiel hinzugefügt – nach Beispieländerungen neu trainieren.',
  'Preparing TTS …': 'TTS wird vorbereitet …',
  'Read LLM answers aloud automatically (local TTS)':
    'LLM-Antworten automatisch vorlesen (lokales TTS)',
  'Ready for the test (1 positive example is not recognized by the model).':
    'Bereit für den Test (1 Positivbeispiel wird vom Modell nicht erkannt).',
  'Ready for the test ({count} positive examples are not recognized by the model).':
    'Bereit für den Test ({count} Positivbeispiele werden vom Modell nicht erkannt).',
  'Ready for the test.': 'Bereit für den Test.',
  'Ready · {seconds} s audio': 'Bereit · {seconds} s Audio',
  'Recognize faces': 'Gesichter erkennen',
  'Recommendation: {items}.': 'Empfehlung: {items}.',
  'Reference text': 'Referenz-Text',
  'Reference voice': 'Referenz-Stimme',
  'Remove “{name}”': '„{name}“ entfernen',
  'Removed “{name}”.': '„{name}“ entfernt.',
  'Reset examples + model': 'Beispiele + Modell zurücksetzen',
  'STT client was shut down.': 'STT-Client wurde beendet.',
  'STT model could not be loaded.': 'STT-Modell konnte nicht geladen werden.',
  'STT model is not loaded.': 'STT-Modell ist nicht geladen.',
  'STT worker crashed.': 'STT-Worker abgestürzt.',
  'Same-origin proxy of the VoxVisor server to the hub configured by VOICEHUB_URL. VOICEHUB_TOKEN is read server-side from the environment and never reaches the browser.':
    'Same-Origin-Proxy des VoxVisor-Servers auf den Hub aus VOICEHUB_URL. Das VOICEHUB_TOKEN kommt aus der Server-Umgebung und gelangt nie in den Browser.',
  'Scores': 'Scores',
  'Scores below are from the model trained at {time} (outdated – retrain after changing examples).':
    'Scores unten stammen vom Modell von {time} (veraltet – nach Beispieländerungen neu trainieren).',
  'Send finished dictations automatically': 'Fertige Diktate automatisch senden',
  'Sent as Authorization: Bearer …': 'Wird als Authorization: Bearer … gesendet.',
  'Show only flagged recordings': 'Nur auffällige Aufnahmen anzeigen',
  'Small MLP (640 log-mel features → 24 hidden → 1) with Adam training and augmentation (gain, noise, time offset). Model and examples stay local in IndexedDB.':
    'Kleines MLP (640 Log-Mel-Features → 24 Hidden → 1) mit Adam-Training und Augmentierung (Pegel, Rauschen, Zeitversatz). Modell und Beispiele bleiben lokal in IndexedDB.',
  'Smaller and faster, weaker German quality.': 'Kleiner und schneller, deutsche Qualität schwächer.',
  'Speak': 'Sprechen',
  'Speaking rate': 'Sprechtempo',
  'Speech in the browser': 'Sprache im Browser',
  'Start': 'Start',
  'Start camera': 'Kamera starten',
  'Start microphone test': 'Mikrofon-Test starten',
  'Start the camera to detect objects, gestures and faces locally.':
    'Starte die Kamera, um Objekte, Gesten und Gesichter lokal zu erkennen.',
  'Start word recognized – listening.': 'Start-Wort erkannt – ich höre zu.',
  'Stop camera': 'Kamera stoppen',
  'Stop microphone test': 'Mikrofon-Test stoppen',
  'Synthesis cancelled.': 'Synthese abgebrochen.',
  'Synthesis running …': 'Synthese läuft …',
  'Synthesizing …': 'Synthetisiere …',
  'System prompt': 'System-Prompt',
  'TTS is not ready yet.': 'TTS ist noch nicht bereit.',
  'TTS manifest could not be loaded.': 'TTS-Manifest konnte nicht geladen werden.',
  'TTS manifest is incomplete.': 'TTS-Manifest ist unvollständig.',
  'TTS positive examples': 'TTS-Positivbeispiele',
  'TTS subscribers': 'TTS-Empfänger',
  'TTS worker crashed.': 'TTS-Worker abgestürzt.',
  'Target / protocol': 'Ziel / Protokoll',
  'Test and activate:': 'Testen und aktivieren:',
  'Test connection': 'Verbindung testen',
  'Testing connection …': 'Prüfe Verbindung …',
  'Text': 'Text',
  'Text (max. {max} characters)': 'Text (max. {max} Zeichen)',
  'The Dictation tab uses the same phrase for transcript detection. For a trained model it should be short and clear (2–4 syllables).':
    'Dieselbe Phrase nutzt der Diktat-Tab für die Erkennung im Transkript. Für ein trainiertes Modell sollte sie kurz und deutlich sein (2–4 Silben).',
  'The adapters (VoxVisorAdapter in src/agent/) mirror VoiceHub-v1 semantics:':
    'Die Adapter (VoxVisorAdapter in src/agent/) spiegeln die VoiceHub-v1-Semantik:',
  'The browser POSTs JSON to this URL (CORS must be allowed).':
    'Der Browser POSTet JSON an diese URL (CORS muss erlaubt sein).',
  'The browser opens a WebSocket connection per send and transmits one JSON object.':
    'Der Browser öffnet pro Sendung eine WebSocket-Verbindung und schickt ein JSON-Objekt.',
  'These models are fixed voice rosters (Apache-2.0): no zero-shot cloning from reference audio. “Reference voice” is the selected voice from the roster; “reference text” is the text you enter. Filter by language and gender above.':
    'Diese Modelle sind feste Stimmen-Roster (Apache-2.0): kein Zero-Shot-Cloning mit Referenzaudio. „Referenz-Stimme“ ist die gewählte Stimme aus dem Roster, „Referenz-Text“ der eingegebene Text. Sprache und Geschlecht filterst du oben.',
  'Thinking …': 'Denkt …',
  'This TTS model does not support the selected language.':
    'Dieses TTS-Modell unterstützt die gewählte Sprache nicht.',
  'Threshold': 'Schwelle',
  'Token': 'Token',
  'Too quiet / almost silent – not used for training. Delete or record again.':
    'Zu leise / fast stumm – wird nicht trainiert. Bitte löschen oder neu aufnehmen.',
  'Train & test': 'Trainieren & Testen',
  'Train a model first.': 'Erst Modell trainieren.',
  'Train model': 'Modell trainieren',
  'Train your own start and stop words locally in the browser. Record your own examples or generate synthetic positives with the TTS voices – training runs entirely on your device.':
    'Trainiere eigene Start- und Stopp-Wörter lokal im Browser. Nimm eigene Beispiele auf oder erzeuge synthetische Positivbeispiele mit den TTS-Stimmen – das Training läuft komplett auf deinem Gerät.',
  'Train:': 'Trainieren:',
  'Training …': 'Trainiere …',
  'Transcript buffer': 'Transcript-Puffer',
  'Transcripts stay local only.': 'Transkripte bleiben nur lokal.',
  'Transport': 'Transport',
  'Transport & target': 'Transport & Ziel',
  'Turn text into spoken language – locally in your browser with Kale Nano (German/English) and Voca64. Choose the reference voice, language and gender below.':
    'Text in gesprochene Sprache verwandeln – lokal im Browser mit Kale Nano (Deutsch/Englisch) und Voca64. Referenz-Stimme, Sprache und Geschlecht wählst du unten.',
  'Unexpected feature dimension: {dim}': 'Unerwartete Feature-Dimension: {dim}',
  'Unknown STT error.': 'Unbekannter STT-Fehler.',
  'Unknown TTS model.': 'Unbekanntes TTS-Modell.',
  'Use wake-word model in dictation': 'Mit Wake-Word-Modell im Diktat verwenden',
  'Validation accuracy': 'Val-Genauigkeit',
  'Very fast (27 M parameters), English only.': 'Sehr schnell (27 M Parameter), nur Englisch.',
  'Voice': 'Stimme',
  'Voice & reference': 'Stimme & Referenz',
  'Voice heartbeat {seconds} s ago': 'Vox-Heartbeat vor {seconds} s',
  'Voice input': 'Vox-Mikrofon',
  'VoiceHub not reachable.': 'VoiceHub nicht erreichbar.',
  'VoiceHub reachable ✓': 'VoiceHub erreichbar ✓',
  'WAV contains no audio data.': 'WAV enthält keine Audiodaten.',
  'Waiting for answer …': 'Wartet auf Antwort …',
  'Wake-word training': 'Wake-Word-Training',
  'VoxVisor connection test': 'VoxVisor Verbindungstest',
  'VoxVisor – local speech hub in the browser: speech-to-text, text-to-speech, wake-word training, vision and agent forwarding.':
    'VoxVisor – lokaler Sprach-Hub im Browser: Speech-to-Text, Text-to-Speech, Wake-Word-Training, Vision und Agent-Weiterleitung.',
  'Write what should be spoken …': 'Schreibe, was gesprochen werden soll …',
  'You (transcript)': 'Du (Transkript)',
  'You are a helpful assistant …': 'Du bist ein hilfsbereiter Assistent …',
  'answer is streamed and optionally read aloud': 'Antwort wird gestreamt und optional vorgelesen',
  'at least one negative example triggers (scores overlap)':
    'mindestens ein Negativbeispiel löst aus (Scores überlappen)',
  'broadcast to all SSE consumers; the bridge injects the token':
    'Broadcast an alle SSE-Consumer; die Bridge setzt das Token',
  'delivered ✓': 'zugestellt ✓',
  'female': 'weiblich',
  'injected server-side by the bridge from VOICEHUB_TOKEN':
    'serverseitig von der Bridge aus VOICEHUB_TOKEN gesetzt',
  'listen: does the content really match “Negative”?':
    'hör rein: passt der Inhalt wirklich zu „Negativ“?',
  'male': 'männlich',
  'neutral': 'neutral',
  'no base URL': 'keine Base-URL',
  'no endpoint': 'kein Endpunkt',
  'no heartbeat': 'kein Heartbeat',
  'no model': 'kein Modell',
  'same event payload, one JSON object per frame': 'gleicher Event-Payload, ein JSON-Objekt pro Frame',
  'sending …': 'sende …',
  'silence': 'Stille',
  'skipped': 'übersprungen',
  'stopped manually': 'manuell gestoppt',
  'the model does not separate the examples cleanly (scores overlap); this warning is not a reason to delete the recording.':
    'das Modell trennt die Beispiele nicht sauber (Scores überlappen); diese Warnung ist kein Grund, die Aufnahme zu löschen.',
  'the model recognizes only {percent} % of positive recordings':
    'das Modell erkennt nur {percent} % der Positivaufnahmen',
  'the text you enter (max. {max} characters). Gender/language filters above change the selection.':
    'der eingegebene Text (max. {max} Zeichen). Gender-/Sprachfilter oben ändern die Auswahl.',
  'training state {time}': 'Stand Training {time}',
  'unknown error': 'unbekannter Fehler',
  '{count} connected': '{count} verbunden',
  '{count} events': '{count} Events',
  '{count} example(s)': '{count} Beispiel(e)',
  '{count} face(s)': '{count} Gesicht(er)',
  '{count} hand(s)': '{count} Hand/Hände',
  '{count} model mismatch': '{count} Modell-Abweichung',
  '{count} model mismatches': '{count} Modell-Abweichungen',
  '{count} negative': '{count} negativ',
  '{count} object(s)': '{count} Objekt(e)',
  '{count} positive': '{count} positiv',
  '{count} positive examples below threshold': '{count} Positivbeispiele unter der Schwelle',
  '{count} recording(s)': '{count} Aufnahme(n)',
  '{count} synthetic': '{count} synthetisch',
  '{count} too quiet': '{count} zu leise',
  '{count} too quiet / almost silent recordings': '{count} zu leise / fast stumme Aufnahmen',
  '{count}/2 background recordings': '{count}/2 Hintergrundaufnahmen',
  '{count}/2 background recordings (record 2–3 × 4 s of room noise)':
    '{count}/2 Hintergrundaufnahmen (2–3 × 4 s Raumgeräusche aufnehmen)',
  '{count}/5 negative examples with other words': '{count}/5 Negativbeispiele mit anderen Wörtern',
  '{count}/5 positive examples': '{count}/5 Positivbeispiele',
  '{count}/5 positive examples (say the keyword or generate TTS examples)':
    '{count}/5 Positivbeispiele (Keyword sagen oder TTS-Beispiele erzeugen)',
  '{model} is loading …': '{model} wird geladen …',
  '{reason} Sending switches automatically – or now:':
    '{reason} Beim Senden wird automatisch umgestellt – oder jetzt:',
  '{seconds} s ago': 'vor {seconds} s',
  '{seconds} s · {rate} Hz · speaking rate {speed}×': '{seconds} s · {rate} Hz · Sprechtempo {speed}×',

  // ---------- Longer training / vision / agent prose ----------
  '1 positive example below threshold': '1 Positivbeispiel unter der Schwelle',
  '1 recording is too quiet (almost silent – record again or delete)':
    '1 zu leise Aufnahme (fast stumm – neu aufnehmen oder löschen)',
  '1 too quiet / almost silent recording': '1 zu leise / fast stumme Aufnahme',
  'A recording is already running.': 'Es läuft bereits eine Aufnahme.',
  'All models (MediaPipe EfficientDet-Lite0, MediaPipe Gesture Recognizer, face-api.js TinyFaceDetector/FaceRecognition) run locally in the browser. No images, videos or embeddings are sent to a server.':
    'Alle Modelle (MediaPipe EfficientDet-Lite0, MediaPipe Gesture Recognizer, face-api.js TinyFaceDetector/FaceRecognition) laufen lokal im Browser. Es werden keine Bilder, Videos oder Embeddings an einen Server gesendet.',
  'At least 2 negative/background examples are required for training.':
    'Mindestens 2 Negativ-/Hintergrundbeispiele zum Trainieren nötig.',
  'At least 2 positive and 2 negative examples are required.':
    'Mindestens 2 positive und 2 negative Beispiele werden benötigt.',
  'At least 2 positive examples are required for training.':
    'Mindestens 2 Positivbeispiele zum Trainieren nötig.',
  'Browser → POST {base}/chat/completions': 'Browser → POST {base}/chat/completions',
  'Browser → POST {endpoint}': 'Browser → POST {endpoint}',
  'Browser → bridge → POST /v1/stt; hub → SSE /v1/stt/stream → agent listener':
    'Browser → Bridge → POST /v1/stt; Hub → SSE /v1/stt/stream → Agent-Listener',
  'Browser → ws://…': 'Browser → ws://…',
  'Click “Start microphone test”: the keyword must trigger; silence, room noise and other sentences must not. Then click “Use wake-word model in dictation” – only then is the model active in the Dictation tab.':
    '„Mikrofon-Test starten“: das Keyword muss ausschlagen; Stille, Raumgeräusch und andere Sätze dürfen nicht ausschlagen. Danach „Mit Wake-Word-Modell im Diktat verwenden“ – erst damit ist das Modell im Diktat-Tab aktiv.',
  'Click “Train model”. The Scores line matters: the negative value must be clearly below the threshold and the positive value clearly above. If a ⚠ warning appears, a negative recording is probably mixed up (e.g. keyword spoken) – record more other words/background and retrain.':
    '„Modell trainieren“ klicken. Wichtig ist die Zeile Scores: Der negative Wert muss deutlich unter der Schwelle liegen, der positive Wert deutlich darüber. Erscheint eine ⚠-Warnung, ist eine Negativaufnahme wahrscheinlich verwechselt (z. B. doch das Keyword gesagt) – mehr andere Wörter/Hintergrund aufnehmen und neu trainieren.',
  'Created {count} synthetic positive examples ({family}). ⚠ TTS voices sometimes mispronounce the keyword – listen to the new entries above and delete mispronounced ones before training.':
    '{count} synthetische Positivbeispiele erzeugt ({family}). ⚠ TTS-Stimmen sprechen das Keyword manchmal anders aus – bitte die neuen Einträge oben anhören und falsch ausgesprochene löschen, bevor du trainierst.',
  'Dictation finished ({reason}).': 'Diktat beendet ({reason}).',
  'Dictation running – speak now.': 'Diktat läuft – sprich jetzt.',
  'Done – the model is current and separates the examples. Run the live test below and activate it in Dictation.':
    'Fertig – Modell ist aktuell und trennt die Beispiele. Jetzt Live-Test unten machen und im Diktat aktivieren.',
  'Everything reset (examples + model). Now record fresh examples: 5–10 positives, 5–10 negatives, 2–3 background – judge by ear, not by score.':
    'Alles zurückgesetzt (Beispiele + Modell). Jetzt sauber neu aufnehmen: 5–10× Positiv, 5–10× Negativ, 2–3× Hintergrund – nach Gehör prüfen, nicht nach Score.',
  'Example deleted – please retrain.': 'Beispiel gelöscht – bitte neu trainieren.',
  'Example relabeled – please retrain.': 'Beispiel ummarkiert – bitte neu trainieren.',
  'Good examples are independent of the model score: Positive = you clearly hear “{keyword}” (listen to TTS first; some voices mispronounce it). Negative = a clearly different word/sentence (e.g. “Danke”, “Window”, “Weather”, “one two three”; no “{keyword}” and no similar-sounding word like “Auto”/“Photo”). Background = 4 s room noise without speech. The score is only a model prediction and changes after every training run – only delete recordings that are too quiet or acoustically do not match the label, not because of the score.':
    'Gute Beispiele – unabhängig vom Modell-Score: Positiv = du hörst deutlich „{keyword}“ (TTS vorher anhören; manche Stimmen sprechen es falsch aus). Negativ = ein klar anderes Wort/Satz (z. B. „Danke“, „Fenster“, „Wetter“, „eins zwei drei“; kein „{keyword}“, auch kein ähnlich klingendes Wort wie „Auto“/„Foto“). Hintergrund = 4 s Raumgeräusch ohne Sprache. Der Score ist nur eine Modell-Vorhersage und ändert sich nach jedem Training – lösche nur Aufnahmen, die zu leise sind oder akustisch nicht zum Label passen, nicht wegen des Scores.',
  'How to train – in 4 steps': 'So trainierst du – in 4 Schritten',
  'Keyword “{keyword}” · trained {time}{stale} · trained on {samples} augmented samples · loss {loss}':
    'Keyword „{keyword}“ · trainiert {time}{stale} · trainiert auf {samples} augmented Samples · Loss {loss}',
  'Model hints below: score = model output (0–1), not a transcription. With an unusable model (overlapping scores) the score says nothing about the audio content; which recording is flagged can change after every training run.':
    'Modell-Hinweise unten: Score = Ausgabe des Modells (0–1), keine Transkription. Bei einem nicht brauchbaren Modell (Scores überlappen) sagt der Score nichts über den Audio-Inhalt aus; welche Aufnahme auffällt, kann sich nach jedem Training ändern.',
  'Model hints below: score = model output (0–1), not a transcription. “Above threshold” only means the model classifies this window as the keyword – not automatically that the keyword is really in the audio.':
    'Modell-Hinweise unten: Score = Ausgabe des Modells (0–1), keine Transkription. „Über Schwelle“ heißt nur, dass das Modell dieses Fenster als Keyword einstuft – nicht automatisch, dass im Audio wirklich das Keyword steckt.',
  'Model prediction: does not recognize the keyword here ({score}). This is not proof of content – judge by ear whether “{keyword}” was said.':
    'Modell-Vorhersage: erkennt das Keyword hier nicht ({score}). Das ist kein Inhaltsnachweis – mach es nur am Gehör fest, ob „{keyword}“ gesagt wurde.',
  'Model prediction: would trigger falsely here ({score}). This does not mean “{keyword}” is in the audio – ':
    'Modell-Vorhersage: würde hier fälschlich auslösen ({score}). Das bedeutet nicht, dass „{keyword}“ im Audio ist – ',
  'Model recognizes only {percent} % of positive recordings – record more positives and retrain.':
    'Modell erkennt nur {percent} % der Positivaufnahmen – mehr Positivbeispiele aufnehmen und neu trainieren.',
  '. If the recordings match the labels, record more/better examples or retrain with different examples; scores are not proof of content.':
    '. Falls die Aufnahmen inhaltlich passen, mehr/bessere Beispiele aufnehmen oder das Modell mit anderen Beispielen neu trainieren; Scores sind kein Inhaltsnachweis.',
  'Note: {count} positive example(s) are not recognized by the model – the model is still usable ({percent} % hit rate).':
    'Hinweis: {count} Positivbeispiel(e) werden vom Modell nicht erkannt – Modell ist trotzdem nutzbar ({percent} % Treffer).',
  'Note: {pos} positive / {neg} negative / {bg} background – recommended are 5–10 positive, 5–10 negative and 2–3 background recordings.':
    'Hinweis: {pos} positiv / {neg} negativ / {bg} Hintergrund – empfohlen sind 5–10 positiv, 5–10 negativ und 2–3 Hintergrundaufnahmen.',
  'Recommended: best German quality among the small browser models, ~77 MB download.':
    'Empfohlen: beste deutsche Qualität der kleinen Browser-Modelle, ~77 MB Download.',
  'Record 5–10 times with “Record negative (1.6 s)” other words or sentences that do not contain your keyword – e.g. “Hello”, “Danke”, “Window”, “I am …”. Also record 2–3 times “Record background (4 s)”: room noise, music/TV or silence. This teaches the model what is not the keyword.':
    'Nimm 5–10× mit „Negativ aufnehmen (1,6 s)“ andere Wörter oder Sätze auf, die nicht dein Keyword enthalten – z. B. „Hallo“, „Danke“, „Fenster“, „Ich heiße …“. Zusätzlich 2–3× „Hintergrund aufnehmen (4 s)“: Raumgeräusch, Musik/TV oder Stille. So lernt das Modell, was kein Keyword ist.',
  'Record background (4 s)': 'Hintergrund aufnehmen (4 s)',
  'Record negative (1.6 s)': 'Negativ aufnehmen (1,6 s)',
  'Record positive (1.6 s)': 'Positiv aufnehmen (1,6 s)',
  'Recording background – stay quiet, let room noise run …':
    'Nehme Hintergrund auf – bleib ruhig, lass Raumgeräusche laufen …',
  'Recording is too quiet (level {level}) and was not saved. Check the microphone and record again.':
    'Aufnahme ist zu leise (Pegel {level}) und wurde nicht gespeichert. Mikrofon prüfen und erneut aufnehmen.',
  'Recording negative example – say something different …':
    'Nehme Negativbeispiel auf – sprich etwas anderes …',
  'Recording positive example – say the keyword now …':
    'Nehme Positivbeispiel auf – sprich jetzt das Keyword …',
  'Recording timed out.': 'Aufnahme-Zeitüberschreitung.',
  'Say your keyword (e.g. “Otto”) 5–10 times with “Record positive (1.6 s)”. Variation helps: closer/farther, normal/quieter. “TTS positive examples” adds 4 other voices – together is ideal.':
    'Sag dein Keyword (z. B. „Otto“) 5–10× mit „Positiv aufnehmen (1,6 s)“. Variation ist gut: näher/weiter weg, normal/leiser. „TTS-Positivbeispiele“ ergänzen 4 andere Stimmen – beides zusammen ist ideal.',
  'Sends POST /v1/stt with {"text":"…","source":"voxvisor"}. The hub fans out the transcript via SSE /v1/stt/stream to all connected agents – the bundled pi/omp extension injects it as a user message into the session. The status shows how many listeners (SSE consumers) are connected.':
    'Sendet POST /v1/stt mit {"text":"…","source":"voxvisor"}. Der Hub verteilt das Transkript per SSE /v1/stt/stream an alle angemeldeten Agenten – die mitgelieferte pi/omp-Erweiterung injiziert es als User-Nachricht in die Session. Der Status zeigt, wie viele Listener (SSE-Consumer) verbunden sind.',
  'The app technically allows 2 positive + 2 negative examples, but that is not enough for reliable detection. More and more varied examples are better. Short words are easily confused with similar words – if it fails, train a longer phrase like “Hey Otto”. Transcript mode does not use the trained model.':
    'Die App erlaubt technisch schon 2 positive + 2 negative Beispiele, das reicht aber nicht für zuverlässige Erkennung. Mehr und abwechslungsreichere Beispiele sind besser. Kurze Wörter werden leichter mit ähnlichen Wörtern verwechselt – falls es nicht klappt, eine längere Phrase wie „Hey Otto“ trainieren. Im Modus „Transkript“ wird das trainierte Modell nicht verwendet.',
  'The live test opens the microphone for this tab. Training alone changes nothing: in the Dictation tab, Start detection must be set to Wake-word model (trained) – the button above sets that. Transcript mode does not use the trained model.':
    'Live-Test öffnet das Mikrofon für diesen Tab. Das Training allein schaltet nichts um: Im Diktat-Tab muss bei „Start-Erkennung“ Wake-Word-Modell (trainiert) gewählt sein – der Button oben stellt das ein. Im Modus „Transkript“ wird das trainierte Modell nicht verwendet.',
  'Threshold = from this score a 1 s window counts as keyword (checked every 100 ms, 2 hits in a row). Scores show the lowest positive and highest negative score; ideally negative is far below the threshold and positive far above. Validation accuracy is only the hit rate on the held-out part of the examples.':
    'Schwelle = ab diesem Score gilt ein 1-s-Fenster als Keyword (geprüft alle 100 ms, 2 Treffer in Folge). Scores zeigen den niedrigsten Positiv- und höchsten Negativ-Score; ideal liegt neg deutlich unter der Schwelle und pos deutlich darüber. Val-Genauigkeit ist nur die Trefferquote auf dem zurückgehaltenen Teil der Beispiele.',
  'Warning{stale}: the highest negative score ({neg}) is above the threshold ({threshold}){overlap}. The model would falsely trigger on at least one negative example – that does not mean the keyword is really audible there. Scores overlap, the threshold ({threshold}) is unreliable; the model is not usable and live test/activation are locked. Check too-quiet recordings first and listen to TTS/flagged recordings; yellow model hints are not proof of content. Remove acoustically wrong examples (e.g. TTS saying a similar word instead of the keyword) and retrain.':
    'Achtung{stale}: Der höchste Negativ-Score ({neg}) liegt über der Schwelle ({threshold}){overlap}. Das Modell würde mindestens ein Negativbeispiel fälschlich als Keyword auslösen – das heißt nicht, dass dort wirklich das Keyword zu hören ist. Die Scores überlappen, die Schwelle ({threshold}) ist nicht belastbar; das Modell ist nicht verwendbar und Live-Test/Aktivieren sind gesperrt. Prüfe zuerst zu leise Aufnahmen und höre TTS-/auffällige Aufnahmen an; die gelben Modell-Hinweise sind kein Inhaltsnachweis. Entferne akustisch falsche Beispiele (z. B. TTS, das ein ähnliches Wort statt des Keywords sagt) und trainiere neu.',
  ' {count} too quiet recording(s) were not used for training.':
    ' {count} zu leise Aufnahme(n) wurden nicht trainiert.',
  ' ⚠ At least one negative example triggers (scores overlap) – inspect examples and retrain.':
    ' ⚠ Mindestens ein Negativbeispiel löst aus (Scores überlappen) – Beispielliste prüfen und neu trainieren.',
  ' ⚠ Model does not recognize {count} positive example(s) (only {percent} % recognized) – record more positives or retrain.':
    ' ⚠ Modell erkennt {count} Positivbeispiel(e) nicht (nur {percent} % erkannt) – mehr Positivbeispiele aufnehmen oder neu trainieren.',
  ' In the Dictation tab, choose Start detection: Wake-word model (trained).':
    ' Im Diktat-Tab „Start-Erkennung: Wake-Word-Modell“ wählen.',
  '{count} background negative examples added – retrain after changing examples.':
    '{count} Hintergrund-Negativbeispiele hinzugefügt – nach Beispieländerungen neu trainieren.',
  '{count} recordings are too quiet (almost silent – record again or delete)':
    '{count} zu leise Aufnahmen (fast stumm – neu aufnehmen oder löschen)',
  '{count}/5 negative examples with clearly different words/sentences (e.g. “Danke”, “Window”, “Weather” – never the keyword and no similar-sounding words)':
    '{count}/5 Negativbeispiele mit klar anderen Wörtern/Sätzen (z. B. „Danke“, „Fenster“, „Wetter“ – nie das Keyword und keine ähnlich klingenden Wörter)',
  '{count} agent listeners (SSE) connected{mark}': '{count} Agent-Listener (SSE) verbunden{mark}',
  ' Note: {count} positive example(s) are not recognized by the model – the model is still usable ({percent} % hit rate).':
    ' Hinweis: {count} Positivbeispiel(e) werden vom Modell nicht erkannt – Modell ist trotzdem nutzbar ({percent} % Treffer).',
  ' Note: {pos} positive / {neg} negative / {bg} background – recommended are 5–10 positive, 5–10 negative and 2–3 background recordings.':
    ' Hinweis: {pos} positiv / {neg} negativ / {bg} Hintergrund – empfohlen sind 5–10 positiv, 5–10 negativ und 2–3 Hintergrundaufnahmen.',
  '{count} background': '{count} Hintergrund',

  // ---------- STT models / prompt ----------
  'Recommended: clearly better German/English accuracy. ~249 MB on WASM q8, ~299 MB on WebGPU q4; the browser picks WebGPU when available.':
    'Empfohlen: deutlich bessere deutsche/englische Erkennung. ~249 MB mit WASM q8, ~299 MB mit WebGPU q4; der Browser wählt WebGPU, wenn verfügbar.',
  'Fast fallback (~77 MB WASM, ~142 MB WebGPU); weaker German accuracy than Whisper Small.':
    'Schneller Fallback (~77 MB WASM, ~142 MB WebGPU); schwächere deutsche Erkennung als Whisper Small.',
  'Smallest and fastest Whisper; weakest German quality.':
    'Kleinstes und schnellstes Whisper; schwächste deutsche Qualität.',
  'Context prompt (optional)': 'Kontext-Prompt (optional)',
  'e.g. VoxVisor, Otto, local speech assistant': 'z. B. VoxVisor, Otto, lokaler Sprachassistent',
  'Whisper only: names and technical terms help recognition. The prompt is not spoken.':
    'Nur Whisper: Namen und Fachbegriffe helfen der Erkennung. Der Prompt wird nicht gesprochen.',
};

