import { writeFileSync } from 'node:fs';
import { buildScreenshotManifest } from './lib/manifest.mjs';

writeFileSync('docs/screenshots.yml', buildScreenshotManifest());
console.log('Wrote docs/screenshots.yml');
