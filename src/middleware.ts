// Build-time page polish. Learners never see the internal "TO VERIFY" marker: each page says it calmly instead
// (src/lib/unchecked.mjs). Source and front matter keep the marker for the audit.
import { defineMiddleware } from 'astro:middleware';
import { calmUnchecked } from './lib/unchecked.mjs';

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!(response.headers.get('content-type') ?? '').includes('text/html')) return response;
  const html = await response.text();
  return new Response(calmUnchecked(html), { status: response.status, statusText: response.statusText, headers: response.headers });
});
