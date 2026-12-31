import { cp, mkdir, rm, stat, writeFile } from 'node:fs/promises';

const bundledApps = { gspace: 'GSpace', studio: 'Markdown Studio' };
const outDir = 'dist-native';

const exists = (path) => stat(path).then(() => true, () => false);

const placeholder = (name) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#0d1512"><title>${name}</title>
<style>body{margin:0;min-height:100dvh;box-sizing:border-box;padding:max(1.5rem,env(safe-area-inset-top)) max(1.5rem,env(safe-area-inset-right)) max(1.5rem,env(safe-area-inset-bottom)) max(1.5rem,env(safe-area-inset-left));background:#0d1512;color:#e8f3ec;font-family:system-ui,sans-serif}p{color:#9db8a9}a{display:inline-flex;align-items:center;min-height:2.75rem;color:#88d6af;font-weight:600}a:focus-visible{outline:2px solid #88d6af;outline-offset:2px}@media (prefers-color-scheme:light){body{background:#f4f8f5;color:#14231b}p{color:#4c6355}a{color:#096444}}</style></head>
<body><h1>${name}</h1><p>${name} is not bundled in this build yet.</p><p><a href="/">Back to apps</a></p></body></html>
`;

for (const [id, name] of Object.entries(bundledApps)) {
  const source = `bundled/${id}`;
  const target = `${outDir}/${id}`;
  // Clean first: a re-run over a smaller/removed source must not ship
  // stale files from the previous bundle. An empty source (no index.html)
  // is a placeholder, not a tile that lands on a missing page.
  await rm(target, { recursive: true, force: true });
  if (await exists(`${source}/index.html`)) {
    await cp(source, target, { recursive: true });
    console.log(`bundled ${id} from ${source}`);
  } else {
    await mkdir(target, { recursive: true });
    await writeFile(`${target}/index.html`, placeholder(name));
    console.log(`bundled ${id}: placeholder (no ${source}/)`);
  }
}
