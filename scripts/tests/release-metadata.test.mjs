import assert from 'node:assert/strict';
import test from 'node:test';
import { desktopAssets, newuiDesktopAssets, parseReleaseMetadata, RELEASE_METADATA_URL, releaseSnapshot } from '../release-metadata.mjs';

const valid = {
  version: '4.0.11',
  name: 'ZeroWall Science 4.0.11',
  publishedAt: '2026-08-21T09:33:40Z',
  assetUrl: 'https://zerowall.chengxunkeji.cn/stable/releases/4.0.11/zerowall-science-4.0.11-win-x64.exe',
  assetName: 'zerowall-science-4.0.11-win-x64.exe',
  assetSha256: 'd0b0babb8d7d88bd6cafa22fddb82939dee6ea3fd52b45d7cc51dc89c4a7b725',
  sizeBytes: 139297753,
};

test('accepts the authoritative ZeroWall Stable metadata', () => {
  const metadata = parseReleaseMetadata(valid);
  const [release] = releaseSnapshot(metadata);
  assert.equal(RELEASE_METADATA_URL, 'https://zerowall.chengxunkeji.cn/stable/releases/latest.json');
  assert.equal(release.tag, 'v4.0.11');
  assert.equal(release.assets[0].url, valid.assetUrl);
  assert.equal(release.assets[0].sha256, valid.assetSha256);
});

test('rejects downloads outside the authoritative HTTPS origin', () => {
  assert.throws(() => parseReleaseMetadata({ ...valid, assetUrl: 'https://example.com/malware.exe' }), /Invalid Windows release URL/u);
  assert.throws(() => parseReleaseMetadata({ ...valid, assetUrl: 'http://zerowall.chengxunkeji.cn/setup.exe' }), /Invalid Windows release URL/u);
});

test('rejects incomplete integrity metadata', () => {
  assert.throws(() => parseReleaseMetadata({ ...valid, assetSha256: 'bad' }), /SHA-256/u);
  assert.throws(() => parseReleaseMetadata({ ...valid, sizeBytes: 0 }), /positive integer/u);
});

test('requires all four filenames, checksums and available downloads for one release', async () => {
  const files = ['win-x64.exe','mac-arm64.dmg','mac-x64.dmg','linux-x64.AppImage']
    .map(suffix => 'zerowall-science-' + valid.version + '-' + suffix);
  const entries = files.map(name => valid.assetSha256 + '  ' + name);
  const mock = (lines, missing = '') => async (url, options) => {
    if (url.endsWith('/SHA256SUMS.txt')) return new Response(lines.join('\n'));
    assert.equal(options.method, 'HEAD');
    assert(files.includes(new URL(url).pathname.split('/').pop()));
    return new Response(null, { status: missing && url.endsWith(missing) ? 404 : 200, headers: { 'content-length': valid.sizeBytes } });
  };
  const assets = await desktopAssets(valid, mock(entries));
  assert.deepEqual(assets.map(file => file.name), files);
  await assert.rejects(desktopAssets(valid, mock(entries.slice(1))), /checksum/);
  await assert.rejects(desktopAssets(valid, mock(entries.concat(entries[1]))), /checksum/);
  await assert.rejects(desktopAssets(valid, mock(entries, '.dmg')), /unavailable/);
  await assert.rejects(desktopAssets({ ...valid, sizeBytes: 1 }, mock(entries)), /differs/);
});

test('resolves the complete newui release tree for every desktop platform', async () => {
  const suffixes = [['win-x64', 'win-x64.exe'], ['mac-arm64', 'mac-arm64.dmg'], ['mac-x64', 'mac-x64.dmg'], ['linux-x64', 'linux-x64.AppImage']];
  const mock = async url => {
    const match = /releases\/(\d+\.\d+\.\d+)\/([^/]+)\/release\.json$/.exec(url);
    assert(match);
    const [, version, target] = match;
    const suffix = suffixes.find(([value]) => value === target)?.[1];
    const name = `zerowall-science-${version}-${suffix}`;
    return new Response(JSON.stringify({ version, target, files: [{ key: `newui/releases/${version}/${target}/${name}`, bytes: 1234, sha256: 'a'.repeat(64) }] }), { status: 200 });
  };
  const assets = await newuiDesktopAssets('4.0.11', mock);
  assert.deepEqual(assets.map(asset => asset.target), suffixes.map(([target]) => target));
  assert(assets.every(asset => asset.url.includes('/newui/releases/4.0.11/')));
});
