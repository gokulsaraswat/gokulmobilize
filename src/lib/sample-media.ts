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

// Platform regression7 parity: loopback/private/link-local/intranet
// hosts are never public content URLs (stored https://127.0.0.1/…
// would make synced devices probe internal services). The URL parser
// normalises integer/octal IPv4 forms to dotted quads first.
const isPrivateHost = (hostname: string): boolean => {
  const host = hostname.replace(/\.$/, '');
  if (host.startsWith('[')) {
    const halves = host.slice(1, -1).split('::');
    const head = halves[0] ? halves[0].split(':') : [];
    const tail = halves.length > 1 && halves[1] ? halves[1].split(':') : [];
    const fill = Array.from({ length: Math.max(0, 8 - head.length - tail.length) }, () => '0');
    const g = [...head, ...(halves.length > 1 ? fill : []), ...tail].map((h) => parseInt(h, 16) || 0);
    if (g.length !== 8) return true;
    return g.every((x) => x === 0) || (g.slice(0, 7).every((x) => x === 0) && g[7] === 1) ||
      (g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xffc0) === 0xfec0 || (g[0] & 0xfe00) === 0xfc00 ||
      (g[0] & 0xff00) === 0xff00 || (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) ||
      g[0] === 0x2002 || (g[0] === 0x2001 && g[1] < 0x0200) || (g[0] === 0x2001 && g[1] === 0x0db8) ||
      (g[0] === 0x0064 && g[1] === 0xff9b) || (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) ||
      g[0] === 0x5f00;
  }
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host === 'internal' || host.endsWith('.internal') || host.endsWith('.home.arpa') || host.endsWith('.lan') || host.endsWith('.home') || host.endsWith('.corp') || host.endsWith('.intranet') ||
    host.endsWith('.invalid') || host.endsWith('.test') || host.endsWith('.example') || host.endsWith('.onion') || host.endsWith('.alt')) return true;
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || b === 0)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 192 && b === 0 && Number(m[3]) === 2) || (a === 198 && b === 51 && Number(m[3]) === 100) ||
    (a === 203 && b === 0 && Number(m[3]) === 113);
};

export function isSafeCustomMediaSrc(value: unknown): boolean {
  if (typeof value !== 'string' || !value || value.length > SAMPLE_MEDIA_MAX_BYTES * 1.4) return false;
  // Canonical base64 only (FileReader output): padding mid-payload or
  // a non-multiple-of-4 length is a broken image, not a replacement.
  const data = /^data:(?:image\/(?:gif|png|jpeg|webp|avif)|video\/(?:mp4|webm));base64,([a-z0-9+/]+={0,2})$/i.exec(value);
  if (data) return data[1].length % 4 === 0;
  if (/[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/\.$/, '');
    return url.protocol === 'https:' && url.port !== '0' && !url.username && !url.password &&
      !isPrivateHost(url.hostname) &&
      (host.startsWith('[') || (host.length <= 253 &&
        host.split('.').every((l) => l.length <= 63 && /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(l)) &&
        host.split('.').length >= 2));
  } catch {
    return false;
  }
}

export function customMediaKind(src: unknown, fallback: SampleMediaKind = 'image'): SampleMediaKind {
  const safeFallback = fallback === 'gif' || fallback === 'video' || fallback === 'image' ? fallback : 'image';
  if (typeof src !== 'string') return safeFallback;
  if (/^data:image\/gif/i.test(src) || /\.gif(?:[?#]|$)/i.test(src)) return 'gif';
  if (/^data:video\//i.test(src) || /\.(?:mp4|webm)(?:[?#]|$)/i.test(src)) return 'video';
  // A known still shape wins over the stored kind too: kind gif/video
  // on a .png (or data:image/png) hid the custom image under reduced
  // motion / hold-hover and showed the SAMPLE poster (reverse spoof,
  // platform regression7). Unknown extension keeps the stored kind.
  if (/^data:image\//i.test(src) || /\.(?:png|jpe?g|webp|avif|svg)(?:[?#]|$)/i.test(src)) return 'image';
  return safeFallback;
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
      kind: customMediaKind(input.src,
        input.kind === 'gif' || input.kind === 'video' || input.kind === 'image' ? input.kind : 'image'),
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
