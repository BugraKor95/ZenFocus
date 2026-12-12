import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { withVersion } from '../scripts/manifest-version.js';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('withVersion replaces only the version and does not mutate the input', () => {
  const manifest = { manifest_version: 3, name: 'ZenFocus', version: '0.0.1' };
  const out = withVersion(manifest, '2.3.4');
  assert.equal(out.version, '2.3.4');
  assert.equal(out.name, 'ZenFocus');
  assert.equal(manifest.version, '0.0.1');
});

test('withVersion rejects versions Chrome would refuse', () => {
  for (const bad of ['', '1.0.0-beta', 'v1.0', '1.2.3.4.5', undefined, 1.1]) {
    assert.throws(() => withVersion({}, bad), /Invalid extension version/);
  }
});

test('package.json version is valid for the manifest', () => {
  const pkg = read('../package.json');
  assert.doesNotThrow(() => withVersion(read('../public/manifest.json'), pkg.version));
});

test('built manifest (if dist exists) carries the package.json version', { skip: !existsSync(new URL('../dist/manifest.json', import.meta.url)) }, () => {
  assert.equal(read('../dist/manifest.json').version, read('../package.json').version);
});
