// The public copy (scripts/publish/export-public.mjs) leaves out internal notes and writes a .public-export marker.
// A test that reads an internal note skips there, and still runs in this repository.
import { existsSync } from 'node:fs';

export const PUBLIC_EXPORT = existsSync(new URL('../../.public-export', import.meta.url));

/** Pass as a node:test option: { skip: INTERNAL_ONLY }. */
export const INTERNAL_ONLY = PUBLIC_EXPORT ? 'reads internal notes, which the public copy leaves out' : false;
