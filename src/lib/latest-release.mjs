import { parseReleaseMetadata, RELEASE_METADATA_URL, resolveDesktopRelease } from '../../scripts/release-metadata.mjs';
export async function fetchLatestRelease({ fetcher = fetch, timeoutMs = 3000, metadataUrl = RELEASE_METADATA_URL } = {}) {
  const controller = new AbortController(); let timer;
  try {
    return await Promise.race([
      (async () => { const response = await fetcher(metadataUrl, { signal: controller.signal, cache: 'no-store', credentials: 'omit' }); if (!response.ok) throw new Error(`Release metadata HTTP ${response.status}`); return parseReleaseMetadata(await response.json(), metadataUrl); })(),
      new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error('Release metadata timeout')); }, timeoutMs); }),
    ]);
  } catch { return null; } finally { clearTimeout(timer); }
}
let refresh;
export function refreshDownloadLinks(root = document, options = {}) {
  refresh ??= fetchLatestRelease(options);
  return refresh.then(async metadata => {
    if (!metadata) return;
    const group = root.querySelector?.('[data-desktop-version]');
    if (group) {
      if (group.dataset.desktopVersion === metadata.version) return;
      let assets;
      try {
        const resolved = await resolveDesktopRelease(metadata, options.fetcher);
        metadata = resolved;
        assets = resolved.assets;
      }
      catch { return; } // Keep the complete static release during a partial rollout.
      for (const asset of assets) {
        const link = group.querySelector('[data-platform="' + asset.target + '"]');
        link.href = asset.url;
        link.download = asset.name;
        link.querySelector('[data-file-size]').textContent = Math.round(asset.size / 1048576) + ' MiB';
      }
      const selected = group.querySelector('[data-download-card][aria-current="true"]');
      const primary = root.querySelector?.('[data-download-primary]');
      if (selected && primary && primary.getAttribute('aria-disabled') === 'false') {
        primary.href = selected.href;
        primary.download = selected.download;
        const size = selected.querySelector('[data-file-size]')?.textContent;
        const sizeNode = primary.querySelector('[data-download-primary-size]');
        if (sizeNode && size) sizeNode.textContent = size;
      }
      group.querySelector('[data-checksums]').href = metadata.checksumUrl ?? `https://github.com/ccfwwm/zerowallscience/releases/download/v${metadata.version}/SHA256SUMS.txt`;
      group.querySelector('[data-release-page]').href = 'https://github.com/ccfwwm/zerowallscience/releases/tag/v' + metadata.version;
      group.dataset.desktopVersion = metadata.version;
    }
    root.querySelectorAll('[data-latest-windows-download]').forEach(link => { link.href = metadata.assetUrl; link.download = metadata.assetName; });
    root.querySelectorAll('[data-release-version]').forEach(node => { node.textContent = `v${metadata.version}`; });
    root.querySelectorAll('[data-release-size]').forEach(node => { node.textContent = `${(metadata.sizeBytes / 1024 / 1024).toFixed(1)} MB`; });
  });
}
