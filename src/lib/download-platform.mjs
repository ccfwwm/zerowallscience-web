const targets = new Set(['win-x64', 'mac-arm64', 'mac-x64', 'linux-x64']);

export function detectPlatformTarget(info = {}) {
  const userAgent = String(info.userAgent ?? '').toLowerCase();
  const platform = String(info.platform ?? '').toLowerCase();
  const architecture = String(info.architecture ?? '').toLowerCase();

  if (userAgent.includes('windows') || platform.includes('win')) return 'win-x64';
  if (userAgent.includes('linux') || platform.includes('linux')) return 'linux-x64';
  if (userAgent.includes('mac') || platform.includes('mac')) {
    if (/arm|aarch64/.test(architecture)) return 'mac-arm64';
    if (/x86|x64|amd64|intel/.test(architecture)) return 'mac-x64';
    return 'mac-arm64';
  }
  return null;
}

export function isDownloadTarget(value) {
  return targets.has(value);
}
