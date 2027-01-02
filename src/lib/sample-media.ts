/**
 * Temporary SAMPLE tile media (Ft): big tiles ship a local labelled
 * Sample (animated SVG + still SVG poster — text assets, so the UTF-8
 * snapshot push carries them) per app, replaceable / hideable /
 * deletable with the choice persisted on this device
 * (`hub-sample-media-v1`). Poster paints first (aspect box, no CLS);
 * the animated SVG only loads/plays on the crazy party — touch hold 2.5s
 * or mouse hover 2s, scroll cancels — and never under reduced motion.
 * Mirrors platform `@gokulsaraswat/config/sample-media`. Local only.
 */

export const SAMPLE_MEDIA_KEY = 'hub-sample-media-v1';
export const SAMPLE_MEDIA_MAX_BYTES = 1_500_000;
export const SAMPLE_MEDIA_ACCEPT =
  'image/gif,image/png,image/jpeg,image/webp,image/avif,video/mp4,video/webm';

export type SampleMediaMode = 'sample' | 'custom' | 'hidden' | 'deleted';
export type SampleMediaKind = 'gif' | 'image' | 'video';
export interface SampleMediaChoice {
  mode: SampleMediaMode;
  src?: string;
  kind?: SampleMediaKind;
}

const KNOWN = new Set(['gspace', 'portfolio', 'admin', 'studio', 'gym', 'converter', 'hub', 'error']);

/** Local sample pair for an app id (unknown apps get the hub sample). */
export function tileSample(appId: string): { animated: string; poster: string; width: number; height: number } {
  const id = KNOWN.has(appId) ? appId : 'hub';
  return {
    animated: `sample-media/${id}.svg`,
    poster: `sample-media/${id}-poster.svg`,
    width: 480,
    height: 360,
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function isSafeCustomMediaSrc(value: unknown): boolean {
  if (typeof value !== 'string' || !value || value.length > SAMPLE_MEDIA_MAX_BYTES * 1.4) return false;
  if (/^data:(?:image\/(?:gif|png|jpeg|webp|avif)|video\/(?:mp4|webm));base64,[a-z0-9+/=]+$/i.test(value)) return true;
  if (/[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      url.hostname.split('.').length >= 2 &&
      url.hostname.split('.').every((l) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(l));
  } catch {
    return false;
  }
}

export function customMediaKind(src: unknown): SampleMediaKind {
  if (typeof src !== 'string') return 'image';
  if (/^data:image\/gif/i.test(src) || /\.gif(?:[?#]|$)/i.test(src)) return 'gif';
  if (/^data:video\//i.test(src) || /\.(?:mp4|webm)(?:[?#]|$)/i.test(src)) return 'video';
  return 'image';
}

export function normaliseChoice(input: unknown): SampleMediaChoice {
  if (!isRecord(input)) return { mode: 'sample' };
  if (input.mode === 'custom' || (input.mode === 'hidden' && input.src !== undefined)) {
    if (!isSafeCustomMediaSrc(input.src)) {
      return input.mode === 'hidden' ? { mode: 'hidden' } : { mode: 'sample' };
    }
    return {
      mode: input.mode,
      src: input.src as string,
      // Src wins over stored kind: kind:'image' on a GIF src must not
      // bypass hold/hover + reduced-motion stilling.
      kind: customMediaKind(input.src) !== 'image' ? customMediaKind(input.src)
        : input.kind === 'gif' || input.kind === 'video' || input.kind === 'image' ? input.kind : 'image',
    };
  }
  if (input.mode === 'hidden' || input.mode === 'deleted') return { mode: input.mode };
  return { mode: 'sample' };
}

export function parseChoices(raw: string | null): Record<string, SampleMediaChoice> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return {};
    const out: Record<string, SampleMediaChoice> = {};
    for (const [key, value] of Object.entries(parsed).slice(0, 32)) {
      if (!/^[a-z][a-z0-9:-]{0,60}$/.test(key)) continue;
      const choice = normaliseChoice(value);
      if (choice.mode !== 'sample') out[key] = choice;
    }
    return out;
  } catch {
    return {};
  }
}

export function applyAction(
  choice: SampleMediaChoice,
  action: 'replace' | 'hide' | 'unhide' | 'delete' | 'restore-sample',
  src?: unknown,
): SampleMediaChoice {
  switch (action) {
    case 'replace':
      return isSafeCustomMediaSrc(src)
        ? { mode: 'custom', src: src as string, kind: customMediaKind(src) }
        : choice;
    case 'hide':
      return choice.mode === 'deleted'
        ? choice
        : choice.src
          ? { mode: 'hidden', src: choice.src, kind: choice.kind }
          : { mode: 'hidden' };
    case 'unhide':
      return choice.mode !== 'hidden'
        ? choice
        : choice.src
          ? { mode: 'custom', src: choice.src, kind: choice.kind }
          : { mode: 'sample' };
    case 'delete':
      return { mode: 'deleted' };
    case 'restore-sample':
      return { mode: 'sample' };
  }
}

export function replacementProblem(file: { type: string; size: number }): string | null {
  if (!/^(?:image\/(?:gif|png|jpeg|webp|avif)|video\/(?:mp4|webm))$/.test(file.type)) {
    return 'Pick a GIF, image or MP4/WebM video.';
  }
  if (!(file.size > 0)) return 'That file is empty.';
  if (file.size > SAMPLE_MEDIA_MAX_BYTES) {
    return `Too big to save on this device (max ${Math.round(SAMPLE_MEDIA_MAX_BYTES / 100_000) / 10} MB) — pick a smaller GIF/image/video.`;
  }
  return null;
}
