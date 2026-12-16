// Site map in one place: menus, home page lists and the sitemap all read from here.
// Words people read live in i18n/strings; this file holds the structure and the
// fixed pixel-font labels (eyebrows, window file names) that stay the same in
// every language.
import type { IconName } from '@shiqi/pixel';
import type { Strings } from '~/i18n';

export const SITE = {
  name: 'shiqi.si',
  url: 'https://shiqi.si',
  copyright: '© 2026 shiqi.si',
} as const;

export type EntryKey = keyof Strings['entries'];

export interface Entry {
  path: string;
  /** Key into strings.entries for the title and description. */
  key: EntryKey;
  /** Pixel-font label, the same in every language. */
  label: string;
  icon: IconName;
}

export const NAV = [
  { path: '/', key: 'home' },
  { path: '/play', key: 'play' },
  { path: '/tools', key: 'tools' },
  { path: '/notes', key: 'notes' },
  { path: '/kafka', key: 'kafka' },
  { path: '/rabbitmq', key: 'rabbitmq' },
  { path: '/ui', key: 'ui' },
] as const satisfies readonly { path: string; key: keyof Strings['nav'] }[];

export const TOYS: readonly Entry[] = [
  { path: '/play/wallpaper', key: 'wallpaper', label: 'WALLPAPER', icon: 'picture' },
  { path: '/play/doodle', key: 'doodle', label: 'DOODLE', icon: 'face' },
  { path: '/play/pad', key: 'pad', label: 'PIXEL PAD', icon: 'pencil' },
];

export const TOOLS: readonly Entry[] = [
  { path: '/tools/time', key: 'time', label: 'TIME', icon: 'clock' },
  { path: '/tools/color', key: 'color', label: 'COLOR', icon: 'palette' },
  { path: '/tools/encode', key: 'encode', label: 'ENCODE', icon: 'swap' },
  { path: '/tools/uuid', key: 'uuid', label: 'UUID', icon: 'dice' },
  { path: '/tools/json', key: 'json', label: 'JSON', icon: 'braces' },
  { path: '/tools/ocr', key: 'ocr', label: 'OCR', icon: 'magnifier' },
];

/** Facts about the site and what's coming, listed on the home page; words in strings.home. */
export const ABOUT = [
  { key: 'ssr', icon: 'bolt' },
  { key: 'pixels', icon: 'grid' },
  { key: 'languages', icon: 'swap' },
  { key: 'server', icon: 'terminal' },
  { key: 'private', icon: 'heart' },
] as const satisfies readonly { key: keyof Strings['home']['about']; icon: IconName }[];

export const NEXT = [
  { key: 'courses', icon: 'book' },
  { key: 'quizzes', icon: 'quiz' },
  { key: 'apis', icon: 'braces' },
  { key: 'toys', icon: 'glider' },
] as const satisfies readonly { key: keyof Strings['home']['next']; icon: IconName }[];

/** The Kafka window on the home page: one row per way in. */
export const KAFKA_LINKS = [
  { key: 'live', path: '/kafka', icon: 'terminal' },
  { key: 'real', path: '/kafka?mode=real', icon: 'bolt' },
  { key: 'course', path: '/kafka/build', icon: 'pencil' },
  { key: 'notes', path: '/notes/commonplace#kafka', icon: 'book' },
] as const satisfies readonly {
  key: keyof Strings['home']['kafka']['links'];
  path: string;
  icon: IconName;
}[];

/** The RabbitMQ window on the home page. */
export const RABBITMQ_LINKS = [
  { key: 'live', path: '/rabbitmq', icon: 'terminal' },
  { key: 'notes', path: '/notes/commonplace#rabbitmq', icon: 'book' },
] as const satisfies readonly {
  key: keyof Strings['home']['rabbitmq']['links'];
  path: string;
  icon: IconName;
}[];

/** Window title (shown like a file name) and eyebrow of each page. */
export const PAGES = {
  play: { file: 'play/', eyebrow: 'PLAY' },
  wallpaper: { file: 'play/wallpaper', eyebrow: 'WALLPAPER' },
  doodle: { file: 'play/doodle', eyebrow: 'DOODLE' },
  pad: { file: 'play/pad', eyebrow: 'PIXEL PAD' },
  tools: { file: 'tools/', eyebrow: 'TOOLS' },
  time: { file: 'tools/time', eyebrow: 'TIME' },
  color: { file: 'tools/color', eyebrow: 'COLOR' },
  encode: { file: 'tools/encode', eyebrow: 'ENCODE' },
  uuid: { file: 'tools/uuid', eyebrow: 'UUID' },
  json: { file: 'tools/json', eyebrow: 'JSON' },
  ocr: { file: 'tools/ocr', eyebrow: 'OCR' },
  notes: { file: 'notes/', eyebrow: 'NOTES' },
  kafka: { file: 'kafka/', eyebrow: 'KAFKA' },
  rabbitmq: { file: 'rabbitmq/', eyebrow: 'RABBITMQ' },
  ui: { file: 'ui/', eyebrow: '@shiqi/ui' },
  siam: { file: 'siam/', eyebrow: 'SIAM' },
} as const;
