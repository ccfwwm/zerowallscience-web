const consoles = new Set([
  'https://code.aicodeme.xyz',
  'https://code.aicodeme.cn',
  'https://hkcode.aicodeme.xyz',
]);

/** Only send the ready event to a known embedding console. */
export function consoleOrigin(referrer) {
  try {
    const url = new URL(referrer);
    return url.protocol === 'https:' && consoles.has(url.origin) ? url.origin : null;
  } catch {
    return null;
  }
}
