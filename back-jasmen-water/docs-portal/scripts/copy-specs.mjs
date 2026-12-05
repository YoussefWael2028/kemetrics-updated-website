#!/usr/bin/env node
/**
 * copy-specs.mjs
 *
 * Copies the backend-owned API contracts into the portal's static/ folder so that
 * Scalar (/api-reference) and the realtime viewer (/realtime) can fetch them.
 *
 *   ../openapi/openapi.yaml   → static/openapi/openapi.yaml
 *   ../asyncapi/asyncapi.yaml → static/asyncapi/asyncapi.yaml
 *
 * Runs automatically on `prestart` and `prebuild`. The backend files are the single
 * source of truth — never hand-edit the copies under static/.
 */
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const portalRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const backendRoot = resolve(portalRoot, '..');

const specs = [
  {
    label: 'OpenAPI',
    from: resolve(backendRoot, 'openapi/openapi.yaml'),
    to: resolve(portalRoot, 'static/openapi/openapi.yaml'),
  },
  {
    label: 'AsyncAPI',
    from: resolve(backendRoot, 'asyncapi/asyncapi.yaml'),
    to: resolve(portalRoot, 'static/asyncapi/asyncapi.yaml'),
  },
];

const missing = specs.filter((s) => !existsSync(s.from));
if (missing.length) {
  console.error('\n✖ copy-specs: backend spec file(s) not found:');
  for (const s of missing) console.error(`    ${s.label}: ${s.from}`);
  console.error(
    '\n  The portal must be built from inside the backend repo (back-jasmen-water/docs-portal),\n' +
      '  next to ../openapi and ../asyncapi. Refusing to build with stale or missing specs.\n',
  );
  process.exit(1);
}

for (const s of specs) {
  mkdirSync(dirname(s.to), { recursive: true });
  copyFileSync(s.from, s.to);
  const kb = (statSync(s.to).size / 1024).toFixed(1);
  console.log(
    `✔ copy-specs: ${s.label.padEnd(8)} ${relative(portalRoot, s.from)} → ${relative(portalRoot, s.to)} (${kb} KB)`,
  );
}
