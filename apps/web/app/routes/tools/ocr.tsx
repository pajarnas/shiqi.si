import {
  Button,
  Callout,
  Card,
  Checkbox,
  Cluster,
  Field,
  Stack,
  TextArea,
  cx,
  useClipboard,
} from '@shiqi/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Worker as TessWorker } from 'tesseract.js';
import { PageWindow, pageMeta } from '~/components/PageWindow';
import { OCR_LANGS, joinResults, langKey, tidyText, type OcrLang } from '~/features/tools/ocr';
import { format, useI18n } from '~/i18n';
import type { Route } from './+types/ocr';

export const meta: Route.MetaFunction = ({ matches }) =>
  pageMeta(matches, (t) => ({ title: t.entries.ocr.title, description: t.ocr.description }));

type State = 'wait' | 'load' | 'read' | 'done' | 'error';

interface Item {
  id: number;
  name: string;
  url: string;
  file: Blob;
  state: State;
  progress: number;
  raw: string;
  text: string;
  confidence: number;
  error?: string;
}

export default function OcrTool() {
  const { t } = useI18n();
  const copy = useClipboard();
  const [langs, setLangs] = useState<OcrLang[]>(['eng', 'chi_sim']);
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [joinCjk, setJoinCjk] = useState(true);
  const [showImage, setShowImage] = useState(false);
  const [over, setOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const pasted = useRef(0);
  const worker = useRef<{ key: string; w: TessWorker } | null>(null);
  // Work queue lives in refs so the loop below never reads stale state.
  const queue = useRef<{ id: number; file: Blob }[]>([]);
  const active = useRef<number | null>(null);
  const busy = useRef(false);
  const langsRef = useRef(langs);
  const joinRef = useRef(joinCjk);

  const patch = useCallback((id: number, p: Partial<Item>) => {
    setItems((all) => all.map((it) => (it.id === id ? { ...it, ...p } : it)));
  }, []);

  const run = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      for (let job = queue.current.shift(); job; job = queue.current.shift()) {
        const key = langKey(langsRef.current);
        if (!key) {
          queue.current.unshift(job);
          break;
        }
        active.current = job.id;
        patch(job.id, { state: 'load', progress: 0 });
        try {
          if (worker.current?.key !== key) {
            await worker.current?.w.terminate();
            worker.current = null;
            const { createWorker } = await import('tesseract.js');
            // Served by the site itself (scripts/ocr-assets.mjs), not a CDN.
            const at = (path: string) => new URL(path, window.location.origin).href;
            const w = await createWorker(key, 1, {
              workerPath: at('/ocr/worker.min.js'),
              corePath: at('/ocr/core'),
              langPath: at('/ocr/lang'),
              workerBlobURL: false,
              logger: (m) => {
                if (active.current == null) return;
                patch(active.current, {
                  state: m.status === 'recognizing text' ? 'read' : 'load',
                  progress: m.progress ?? 0,
                });
              },
            });
            worker.current = { key, w };
          }
          const { data } = await worker.current.w.recognize(job.file);
          patch(job.id, {
            state: 'done',
            progress: 1,
            raw: data.text,
            text: tidyText(data.text, joinRef.current),
            confidence: data.confidence,
          });
        } catch (e) {
          patch(job.id, { state: 'error', error: e instanceof Error ? e.message : String(e) });
        }
        active.current = null;
      }
    } finally {
      busy.current = false;
    }
  }, [patch]);

  // Re-tidy finished results when the spacing option changes.
  const changeJoin = (on: boolean) => {
    setJoinCjk(on);
    joinRef.current = on;
    setItems((all) =>
      all.map((it) => (it.state === 'done' ? { ...it, text: tidyText(it.raw, on) } : it)),
    );
  };

  const add = useCallback(
    (files: Iterable<File>) => {
      const fresh: Item[] = [];
      for (const f of files) {
        if (!f.type.startsWith('image/')) continue;
        const id = nextId.current++;
        fresh.push({
          id,
          name:
            f.name && f.name !== 'image.png'
              ? f.name
              : format(t.ocr.pasted, { n: ++pasted.current }),
          url: URL.createObjectURL(f),
          file: f,
          state: 'wait',
          progress: 0,
          raw: '',
          text: '',
          confidence: 0,
        });
      }
      if (!fresh.length) return;
      queue.current.push(...fresh.map(({ id, file }) => ({ id, file })));
      setItems((all) => [...all, ...fresh]);
      setSelected((s) => s ?? fresh[0]!.id);
      void run();
    },
    [t, run],
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.items ?? [])]
        .filter((i) => i.type.startsWith('image/'))
        .map((i) => i.getAsFile())
        .filter((f): f is File => f != null);
      if (files.length) {
        e.preventDefault();
        add(files);
      }
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [add]);

  useEffect(
    () => () => {
      void worker.current?.w.terminate();
      worker.current = null;
    },
    [],
  );

  const toggleLang = (lang: OcrLang, on: boolean) => {
    const nextLangs = on ? [...langs, lang] : langs.filter((l) => l !== lang);
    setLangs(nextLangs);
    langsRef.current = nextLangs;
    if (!nextLangs.length) return;
    // Read the finished images again with the new languages.
    const again = items.filter((it) => it.state === 'done' || it.state === 'error');
    queue.current.push(...again.map(({ id, file }) => ({ id, file })));
    setItems((all) =>
      all.map((it) =>
        again.some((a) => a.id === it.id)
          ? { ...it, state: 'wait', progress: 0, raw: '', text: '' }
          : it,
      ),
    );
    void run();
  };

  const remove = (id: number) => {
    const it = items.find((i) => i.id === id);
    if (!it || it.state === 'load' || it.state === 'read') return;
    URL.revokeObjectURL(it.url);
    queue.current = queue.current.filter((j) => j.id !== id);
    const rest = items.filter((i) => i.id !== id);
    setItems(rest);
    if (selected === id) setSelected(rest[0]?.id ?? null);
  };

  const current = items.find((it) => it.id === selected);
  const done = items.filter((it) => it.state === 'done');
  const pct = (n: number) => Math.round(n * 100);

  const status = (it: Item) => {
    switch (it.state) {
      case 'wait':
        return t.ocr.waiting;
      case 'load':
        return format(t.ocr.loading, { pct: pct(it.progress) });
      case 'read':
        return format(t.ocr.reading, { pct: pct(it.progress) });
      case 'done':
        return format(t.ocr.done, { pct: Math.round(it.confidence) });
      default:
        return format(t.ocr.failed, { error: it.error ?? '' });
    }
  };

  return (
    <PageWindow page="ocr" title={t.entries.ocr.title} lede={t.ocr.lede}>
      <Stack gap={5}>
        <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="ui-field__label">{t.ocr.languages}</legend>
          <Cluster gap={4}>
            {OCR_LANGS.map((lang) => (
              <Checkbox
                key={lang}
                label={t.ocr.langs[lang]}
                checked={langs.includes(lang)}
                onChange={(e) => toggleLang(lang, e.target.checked)}
              />
            ))}
          </Cluster>
          {!langs.length && (
            <p className="ocr-item__status ocr-item__status--error">{t.ocr.pickLang}</p>
          )}
        </fieldset>

        <div
          className={cx('ocr-drop', over && 'ocr-drop--over')}
          role="button"
          tabIndex={0}
          onClick={() => fileInput.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInput.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            add(e.dataTransfer.files);
          }}
        >
          <strong>{t.ocr.drop}</strong>
          <p>{t.ocr.dropHint}</p>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) add(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {items.length > 0 && (
          <ul className="ocr-items" aria-label={t.ocr.images}>
            {items.map((it) => (
              <li
                key={it.id}
                className={cx('ocr-item', it.id === selected && 'ocr-item--selected')}
              >
                <button
                  type="button"
                  className="ocr-item__pick"
                  onClick={() => setSelected(it.id)}
                  aria-pressed={it.id === selected}
                >
                  <img src={it.url} alt="" />
                  <span>
                    <span className="ocr-item__name">{it.name}</span>
                    <span
                      className={cx(
                        'ocr-item__status',
                        it.state === 'error' && 'ocr-item__status--error',
                      )}
                      style={{ display: 'block' }}
                    >
                      {status(it)}
                    </span>
                    <span className="ocr-bar" style={{ display: 'block' }}>
                      <span style={{ width: `${it.state === 'done' ? 100 : pct(it.progress)}%` }} />
                    </span>
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(it.id)}
                  aria-label={format(t.ocr.remove, { name: it.name })}
                >
                  ×
                </Button>
              </li>
            ))}
          </ul>
        )}

        <Card padded>
          <Stack gap={3}>
            <Cluster gap={3}>
              <Checkbox
                label={t.ocr.joinCjk}
                checked={joinCjk}
                onChange={(e) => changeJoin(e.target.checked)}
              />
              <Checkbox
                label={t.ocr.showImage}
                checked={showImage}
                onChange={(e) => setShowImage(e.target.checked)}
              />
            </Cluster>
            {showImage && current && (
              <div className="ocr-view">
                <img src={current.url} alt={current.name} />
              </div>
            )}
            <Field
              label={
                current?.state === 'done'
                  ? `${t.ocr.result} · ${current.name} · ${format(t.ocr.chars, { n: current.text.length })}`
                  : t.ocr.result
              }
            >
              {(p) => (
                <TextArea
                  {...p}
                  className="ocr-text"
                  rows={12}
                  placeholder={t.ocr.placeholder}
                  value={current?.state === 'done' ? current.text : ''}
                  readOnly={current?.state !== 'done'}
                  onChange={(e) => current && patch(current.id, { text: e.target.value })}
                />
              )}
            </Field>
            <Cluster gap={3}>
              <Button
                disabled={current?.state !== 'done'}
                onClick={() => current && void copy(current.text)}
              >
                {t.ocr.copy}
              </Button>
              <Button
                variant="secondary"
                disabled={!done.length}
                onClick={() => void copy(joinResults(done))}
              >
                {t.ocr.copyAll}
              </Button>
            </Cluster>
          </Stack>
        </Card>

        <Callout>{t.ocr.tips}</Callout>
      </Stack>
    </PageWindow>
  );
}
