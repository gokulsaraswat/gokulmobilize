/** Native build only: links to the built page file (`/faq.html`), because
 *  Capacitor serves extension-less paths as the root index.html. Root, file,
 *  query and hash hrefs pass through unchanged, as do external and
 *  non-http(s) links (mailto:, tel:) — appending .html to those would break
 *  them. A path with backslashes/controls is not local: browsers treat
 *  `/\\evil.example` as protocol-relative, so it degrades to `#`. */
export function fileHref(href: string): string {
  // Browsers strip tabs/newlines inside schemes ('java\tscript:' runs)
  // and treat backslashes as slashes ('\\\\evil.example' is
  // protocol-relative): only http(s)/mailto/tel may pass through.
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href.replace(/[\t\r\n]/g, ''));
  if (scheme && !/^(https?|mailto|tel)$/i.test(scheme[1])) return '#';
  if (href.startsWith('\\')) return '#';
  const cut = href.search(/[?#]/);
  const path = cut === -1 ? href : href.slice(0, cut);
  const suffix = cut === -1 ? '' : href.slice(cut);
  if (path.startsWith('//')) return '#'; // protocol-relative is off-origin, never a footer page
  if (path.startsWith('/') && (/[\\\s\u0000-\u001f\u007f]/.test(path) || /%(2f|5c|0[0-9a-f]|1[0-9a-f]|7f|c0|c1)/i.test(path) || /%(?:25)+(2f|5c|2e|0[0-9a-f]|1[0-9a-f]|7f|c0|c1)/i.test(path) || path.split('/').some((seg) => /^(\.|%2e){1,2}((;|%3b).*)?$/i.test(seg)))) return '#';
  const local = path.startsWith('/') && !path.startsWith('//');
  const file = !local
    ? path
    : path === '/'
      ? '/index.html'
      : /\.[a-z0-9]+$/i.test(path)
        ? path
        : `${path.replace(/\/$/, '')}.html`;
  return `${file}${suffix}`;
}
