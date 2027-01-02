/** PWA + APK readiness check (no build, no secrets printed):
 *  manifest/icons/shortcuts, Capacitor config, Android signing wiring.
 *  Exit 1 only on a real breakage; missing signing env = unsigned-ready. */
import { existsSync, readFileSync } from 'node:fs';

const fail = [];
const note = [];
const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
for (const key of ['name', 'short_name', 'start_url', 'scope', 'display', 'theme_color', 'background_color']) {
  if (!manifest[key]) fail.push(`manifest missing ${key}`);
}
const sizes = (manifest.icons ?? []).map((i) => i.sizes);
if (!sizes.includes('192x192') || !sizes.includes('512x512')) fail.push('manifest needs 192 + 512 icons');
if (!(manifest.icons ?? []).some((i) => i.purpose === 'maskable')) fail.push('manifest needs a maskable icon');
for (const icon of manifest.icons ?? []) {
  if (!existsSync(`public/${icon.src}`)) fail.push(`icon file missing: ${icon.src}`);
}
for (const name of ['Ask AI', 'Music', 'Calendar']) {
  if (!(manifest.shortcuts ?? []).some((s) => s.name === name)) fail.push(`manifest shortcut missing: ${name}`);
}
const cap = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
if (!cap.appId || !cap.appName || cap.webDir !== 'dist-native') fail.push('capacitor config incomplete');
const gradle = readFileSync('android/app/build.gradle', 'utf8');
if (!gradle.includes('ANDROID_KEYSTORE_PATH') || !gradle.includes('signingConfigs')) fail.push('android release signing not wired from env');
if (!gradle.includes('ANDROID_VERSION_CODE')) fail.push('android versionCode not env-driven');
const vars = readFileSync('android/variables.gradle', 'utf8');
const target = Number(vars.match(/targetSdkVersion = (\d+)/)?.[1] ?? 0);
if (target < 35) fail.push(`targetSdk ${target} too old for current Play/sideload expectations`);
if (!existsSync('android/gradlew')) fail.push('gradle wrapper missing');
note.push(process.env.ANDROID_KEYSTORE_PATH ? 'signing: keystore env present (value not shown)' : 'signing: no keystore env here — release APK would be unsigned until CI secrets / local env are set');
note.push(`targetSdk ${target}, appId ${cap.appId}, webDir ${cap.webDir}`);
for (const line of note) console.log(`ok: ${line}`);
if (fail.length) { for (const line of fail) console.error(`FAIL: ${line}`); process.exit(1); }
console.log('PWA + APK readiness: pass');
