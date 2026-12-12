import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const VERSION_RE = /^\d+(\.\d+){0,3}$/;

/**
 * Returns a copy of the manifest with `version` replaced by the given one.
 * Chrome accepts 1-4 dot-separated integers only, so anything else throws.
 */
export function withVersion(manifest, version) {
  if (typeof version !== 'string' || !VERSION_RE.test(version)) {
    throw new Error(`Invalid extension version "${version}" (expected e.g. 1.2.3)`);
  }
  return { ...manifest, version };
}

/**
 * Vite plugin: package.json is the single source of truth for the version.
 * After the build, dist/manifest.json gets that version.
 */
export function manifestVersionPlugin(root = process.cwd()) {
  return {
    name: 'zenfocus-manifest-version',
    apply: 'build',
    // closeBundle runs after Vite has copied public/, so our file wins.
    closeBundle() {
      const { version } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
      const manifest = JSON.parse(readFileSync(resolve(root, 'public/manifest.json'), 'utf8'));
      writeFileSync(
        resolve(root, 'dist/manifest.json'),
        JSON.stringify(withVersion(manifest, version), null, 2) + '\n',
      );
    },
  };
}
