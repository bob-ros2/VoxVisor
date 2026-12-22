import { getLocale } from '../i18n';

export type PrivacyMode = 'off' | 'all' | 'unknown';

export interface VisionOptions {
  objects: boolean;
  gestures: boolean;
  faces: boolean;
  expressions: boolean;
  gaze: boolean;
  privacy: PrivacyMode;
}

/** Normalized source coordinates (0..1, unmirrored). */
export interface VisionBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ObjectResult {
  label: string;
  labelDe: string;
  score: number;
  box: VisionBox;
}

export interface FaceResult {
  name: string | null;
  known: boolean;
  distance: number | null;
  expression: string;
  expressionDe: string;
  gaze: string;
  gazeDe: string;
  box: VisionBox;
  score: number;
}

export interface GesturePoint {
  x: number;
  y: number;
}

export interface GestureResult {
  gesture: string;
  gestureDe: string;
  score: number;
  handedness: string;
  handednessDe: string;
  landmarks: GesturePoint[];
}

export interface KnownFaceSummary {
  name: string;
  count: number;
}

export interface VisionState {
  ready: boolean;
  loading: boolean;
  loadingMessage: string;
  running: boolean;
  error: string;
  options: VisionOptions;
  objects: ObjectResult[];
  faces: FaceResult[];
  gestures: GestureResult[];
  knownFaces: KnownFaceSummary[];
  fps: number;
  backend: { mediapipe: string; tfjs: string };
}

export const DEFAULT_VISION_OPTIONS: VisionOptions = {
  objects: true,
  gestures: true,
  faces: true,
  expressions: true,
  gaze: true,
  privacy: 'off',
};

export const OBJECT_LABELS_DE: Record<string, string> = {
  person: 'Person',
  bicycle: 'Fahrrad',
  car: 'Auto',
  motorcycle: 'Motorrad',
  airplane: 'Flugzeug',
  bus: 'Bus',
  train: 'Zug',
  truck: 'LKW',
  boat: 'Boot',
  'traffic light': 'Ampel',
  'fire hydrant': 'Hydrant',
  'stop sign': 'Stoppschild',
  'parking meter': 'Parkuhr',
  bench: 'Bank',
  bird: 'Vogel',
  cat: 'Katze',
  dog: 'Hund',
  horse: 'Pferd',
  sheep: 'Schaf',
  cow: 'Kuh',
  elephant: 'Elefant',
  bear: 'Bär',
  zebra: 'Zebra',
  giraffe: 'Giraffe',
  backpack: 'Rucksack',
  umbrella: 'Regenschirm',
  handbag: 'Handtasche',
  tie: 'Krawatte',
  suitcase: 'Koffer',
  frisbee: 'Frisbee',
  skis: 'Ski',
  snowboard: 'Snowboard',
  'sports ball': 'Ball',
  kite: 'Drachen',
  'baseball bat': 'Baseballschläger',
  'baseball glove': 'Baseballhandschuh',
  skateboard: 'Skateboard',
  surfboard: 'Surfbrett',
  'tennis racket': 'Tennisschläger',
  bottle: 'Flasche',
  'wine glass': 'Weinglas',
  cup: 'Tasse',
  fork: 'Gabel',
  knife: 'Messer',
  spoon: 'Löffel',
  bowl: 'Schüssel',
  banana: 'Banane',
  apple: 'Apfel',
  sandwich: 'Sandwich',
  orange: 'Orange',
  broccoli: 'Brokkoli',
  carrot: 'Karotte',
  'hot dog': 'Hotdog',
  pizza: 'Pizza',
  donut: 'Donut',
  cake: 'Kuchen',
  chair: 'Stuhl',
  couch: 'Sofa',
  'potted plant': 'Zimmerpflanze',
  bed: 'Bett',
  'dining table': 'Esstisch',
  toilet: 'Toilette',
  tv: 'Fernseher',
  laptop: 'Laptop',
  mouse: 'Maus',
  remote: 'Fernbedienung',
  keyboard: 'Tastatur',
  'cell phone': 'Handy',
  microwave: 'Mikrowelle',
  oven: 'Ofen',
  toaster: 'Toaster',
  sink: 'Waschbecken',
  refrigerator: 'Kühlschrank',
  book: 'Buch',
  clock: 'Uhr',
  vase: 'Vase',
  scissors: 'Schere',
  'teddy bear': 'Teddybär',
  'hair drier': 'Föhn',
  toothbrush: 'Zahnbürste',
};

export const GESTURE_LABELS_DE: Record<string, string> = {
  Closed_Fist: 'Faust',
  Open_Palm: 'Offene Hand',
  Pointing_Up: 'Zeigefinger hoch',
  Thumb_Down: 'Daumen runter',
  Thumb_Up: 'Daumen hoch',
  Victory: 'Victory',
  ILoveYou: 'Ich-liebe-dich-Geste',
  None: 'Keine Geste',
};

export const EXPRESSION_LABELS_DE: Record<string, string> = {
  neutral: 'neutral',
  happy: 'fröhlich',
  sad: 'traurig',
  angry: 'wütend',
  fearful: 'ängstlich',
  disgusted: 'angewidert',
  surprised: 'überrascht',
};

export const GAZE_LABELS_DE: Record<string, string> = {
  mitte: 'Mitte',
  links: 'links',
  rechts: 'rechts',
  oben: 'oben',
  unten: 'unten',
};

export const GESTURE_LABELS_EN: Record<string, string> = {
  Closed_Fist: 'Fist',
  Open_Palm: 'Open hand',
  Pointing_Up: 'Pointing up',
  Thumb_Down: 'Thumb down',
  Thumb_Up: 'Thumb up',
  Victory: 'Victory',
  ILoveYou: 'I love you',
  None: 'No gesture',
};

export const EXPRESSION_LABELS_EN: Record<string, string> = {
  neutral: 'neutral',
  happy: 'happy',
  sad: 'sad',
  angry: 'angry',
  fearful: 'fearful',
  disgusted: 'disgusted',
  surprised: 'surprised',
};

export const GAZE_LABELS_EN: Record<string, string> = {
  mitte: 'center',
  links: 'left',
  rechts: 'right',
  oben: 'up',
  unten: 'down',
};

export function localizedObjectLabel(raw: string, german: string): string {
  return getLocale() === 'de' ? german : raw;
}

export function localizedGestureLabel(code: string, german: string): string {
  return getLocale() === 'de' ? german : (GESTURE_LABELS_EN[code] ?? code);
}

export function localizedExpressionLabel(code: string, german: string): string {
  return getLocale() === 'de' ? german : (EXPRESSION_LABELS_EN[code] ?? code);
}

export function localizedGazeLabel(code: string, german: string): string {
  if (getLocale() === 'de') return german;
  return code
    .split('-')
    .map((part) => GAZE_LABELS_EN[part] ?? part)
    .join(' ');
}

export function localizedHandedness(code: string, german: string): string {
  if (getLocale() === 'de') return german;
  return code === 'Left' ? 'left' : code === 'Right' ? 'right' : '';
}
