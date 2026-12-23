export const RELEASE_METADATA_URL = 'https://zerowall.chengxunkeji.cn/stable/releases/latest.json';
export const NEWUI_RELEASE_ROOT = 'https://zerowall.chengxunkeji.cn/newui/releases/';

export function parseReleaseMetadata(value, metadataUrl = RELEASE_METADATA_URL) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('Release metadata must be an object.');
  }

  const version = requiredString(value.version, 'version');
  const assetUrl = requiredString(value.assetUrl ?? value.url, 'assetUrl');
  const assetName = requiredString(value.assetName, 'assetName');
  const assetSha256 = requiredString(value.assetSha256, 'assetSha256').toLowerCase();
  const sizeBytes = value.sizeBytes;
  const publishedAt = requiredString(value.publishedAt, 'publishedAt');
  const download = new URL(assetUrl);
  const metadata = new URL(metadataUrl);

  if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/u.test(version)) {
    throw new TypeError(`Invalid release version: ${version}`);
  }
  if (download.protocol !== 'https:' || download.origin !== metadata.origin || !download.pathname.toLowerCase().endsWith('.exe')) {
    throw new TypeError(`Invalid Windows release URL: ${assetUrl}`);
  }
  if (!Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) {
    throw new TypeError('sizeBytes must be a positive integer.');
  }
  if (!/^[a-f0-9]{64}$/u.test(assetSha256)) {
    throw new TypeError('assetSha256 must be a SHA-256 hex digest.');
  }

  return {
    version,
    name: optionalString(value.name) ?? `ZeroWall Science ${version}`,
    publishedAt,
    assetUrl: download.href,
    assetName,
    assetSha256,
    sizeBytes,
  };
}

export function releaseSnapshot(metadata) {
  return [{
    tag: `v${metadata.version}`,
    name: metadata.name,
    published: metadata.publishedAt,
    url: metadata.assetUrl,
    assets: metadata.assets ?? [{
      name: metadata.assetName,
      size: metadata.sizeBytes,
      url: metadata.assetUrl,
      sha256: metadata.assetSha256,
    }],
  }];
}

function requiredString(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`${field} must be a non-empty string.`);
  }
  return value.trim();
}

function optionalString(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

const targets = ['win-x64.exe', 'mac-arm64.dmg', 'mac-x64.dmg', 'linux-x64.AppImage'];

// Switch the four links together only after every advertised installer is available.
export async function desktopAssets(metadata, fetcher = fetch) {
  const base = new URL('/stable/releases/' + metadata.version + '/', RELEASE_METADATA_URL);
  const options = { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000) };
  const sums = await fetcher(base.href + 'SHA256SUMS.txt', options);
  if (!sums.ok) throw new Error('Release checksums unavailable');
  const entries = (await sums.text()).trim().split(/\r?\n/).map(line => line.split('  '));
  return Promise.all(targets.map(async suffix => {
    const name = 'zerowall-science-' + metadata.version + '-' + suffix;
    const url = base.href + name;
    const matches = entries.filter(([, file]) => file === name);
    if (matches.length !== 1 || !/^[a-f0-9]{64}$/.test(matches[0][0])) throw new Error('Missing or ambiguous checksum for ' + name);
    const sha256 = matches[0][0];
    const result = await fetcher(url, { ...options, method: 'HEAD' });
    const size = Number(result.headers.get('content-length'));
    if (!result.ok || !Number.isSafeInteger(size) || size <= 0) throw new Error('Installer unavailable for ' + name);
    if (suffix === 'win-x64.exe' && (metadata.assetUrl !== url || metadata.sizeBytes !== size || metadata.assetSha256 !== sha256)) {
      throw new Error('Windows installer differs from the stable release');
    }
    return { target: suffix.split('.')[0], name, size, url, sha256 };
  }));
}

// The stable pointer carries the current version. Complete desktop artifacts
// are published under the newui tree, with one signed release manifest per
// platform. Resolving those manifests keeps the public download page current.
export async function newuiDesktopAssets(version, fetcher = fetch) {
  const targets = [
    ['win-x64', 'win-x64.exe'],
    ['mac-arm64', 'mac-arm64.dmg'],
    ['mac-x64', 'mac-x64.dmg'],
    ['linux-x64', 'linux-x64.AppImage'],
  ];
  const options = { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000) };
  return Promise.all(targets.map(async ([target, suffix]) => {
    const directory = new URL(`${version}/${target}/`, NEWUI_RELEASE_ROOT);
    const response = await fetcher(new URL('release.json', directory).href, options);
    if (!response.ok) throw new Error(`Release manifest unavailable for ${target}`);
    const manifest = await response.json();
    if (manifest?.version !== version || manifest?.target !== target) throw new Error(`Release manifest identity mismatch for ${target}`);
    const expectedName = `zerowall-science-${version}-${suffix}`;
    const file = Array.isArray(manifest?.files) ? manifest.files.find(item => item?.key?.endsWith('/' + expectedName)) : null;
    if (!file || typeof file.key !== 'string' || !Number.isSafeInteger(file.bytes) || file.bytes <= 0 || !/^[a-f0-9]{64}$/u.test(file.sha256 || '')) {
      throw new Error(`Invalid release manifest for ${target}`);
    }
    const expectedKey = `newui/releases/${version}/${target}/${expectedName}`;
    if (file.key !== expectedKey) throw new Error(`Unexpected release path for ${target}`);
    return { target, name: expectedName, size: file.bytes, url: new URL(`${target}/${expectedName}`, new URL(`${version}/`, NEWUI_RELEASE_ROOT)).href, sha256: file.sha256 };
  }));
}

export async function resolveDesktopRelease(metadata, fetcher = fetch) {
  try {
    const assets = await newuiDesktopAssets(metadata.version, fetcher);
    const windows = assets.find(asset => asset.target === 'win-x64');
    return {
      ...metadata,
      assetUrl: windows.url,
      assetName: windows.name,
      assetSha256: windows.sha256,
      sizeBytes: windows.size,
      assets,
      checksumUrl: `https://github.com/ccfwwm/zerowallscience/releases/download/v${metadata.version}/SHA256SUMS.txt`,
      source: 'newui',
    };
  } catch {
    const assets = await desktopAssets(metadata, fetcher);
    return { ...metadata, assets, source: 'stable' };
  }
}
