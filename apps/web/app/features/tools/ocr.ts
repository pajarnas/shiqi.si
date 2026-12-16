// Image-to-text helpers for the OCR tool. Recognition itself runs in tesseract.js
// (WebAssembly, in a Web Worker); this file keeps the pure parts testable.

/** Tesseract language codes the page offers, in display order. */
export const OCR_LANGS = ['eng', 'chi_sim', 'chi_tra'] as const;
export type OcrLang = (typeof OCR_LANGS)[number];

/** Tesseract wants the languages joined with "+", in a stable order. */
export function langKey(langs: Iterable<OcrLang>): string {
  const set = new Set(langs);
  return OCR_LANGS.filter((l) => set.has(l)).join('+');
}

const CJK = '\\u3000-\\u303f\\u3400-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef';
const cjkGap = new RegExp(`([${CJK}])[ \\t]+(?=[${CJK}])`, 'gu');

/**
 * Tesseract puts a space between every Chinese character. Drop spaces that sit
 * between two CJK characters, keep the ones next to Latin text, and trim
 * trailing spaces and runs of blank lines.
 */
export function tidyText(text: string, joinCjk = true): string {
  let s = text.replace(/\r\n?/g, '\n');
  if (joinCjk) s = s.replace(cjkGap, '$1');
  return s
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** "Copy all" text: one block per image, headed by its name when there are several. */
export function joinResults(rows: readonly { name: string; text: string }[]): string {
  if (rows.length === 1) return rows[0]!.text;
  return rows.map((r) => `[${r.name}]\n${r.text}`).join('\n\n');
}
