import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import BrowserOnly from '@docusaurus/BrowserOnly';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useColorMode } from '@docusaurus/theme-common';

/**
 * REST reference — custom Scalar mount.
 *
 * Why not @scalar/docusaurus? On client-side (SPA) navigation that plugin leaves the page
 * empty because its bundle only initialises on a full page load. Here we load the Scalar CDN
 * bundle once, then explicitly create / destroy an instance every time this page mounts.
 */

const SCALAR_CDN = 'https://cdn.jsdelivr.net/npm/@scalar/api-reference';
const LEGACY_CONFIG_ID = 'api-reference';

const BRAND_CSS = `
  .light-mode, .dark-mode { --scalar-custom-header-height: var(--ifm-navbar-height, 60px); }
  .light-mode { --scalar-color-accent: #1b5fdc; --scalar-background-accent: #1b5fdc14; }
  .dark-mode  { --scalar-color-accent: #5ea2ff; --scalar-background-accent: #5ea2ff1f; }
`;

let scalarLoader = null;

/** Inject the Scalar CDN script once per browser session; resolve when it has executed. */
function loadScalar() {
  if (typeof window !== 'undefined' && window.Scalar?.createApiReference) {
    return Promise.resolve(window.Scalar);
  }
  if (scalarLoader) return scalarLoader;

  scalarLoader = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCALAR_CDN;
    script.async = true;
    script.dataset.scalarCdn = 'true';
    script.onload = () => resolve(window.Scalar);
    script.onerror = () => {
      script.remove();
      scalarLoader = null; // allow a retry on next mount
      reject(new Error(`Could not load the Scalar bundle from ${SCALAR_CDN}`));
    };
    document.head.appendChild(script);
  });
  return scalarLoader;
}

function ScalarReference({ specUrl }) {
  const hostRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const { colorMode } = useColorMode();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let cancelled = false;
    let api = null;
    let usedLegacy = false;

    const config = {
      url: specUrl,
      theme: 'default',
      customCss: BRAND_CSS,
      forceDarkModeState: colorMode === 'dark' ? 'dark' : 'light',
      hideDarkModeToggle: true,
      withDefaultFonts: false,
      metaData: { title: 'Jasmen Water — REST API' },
      _integration: 'docusaurus',
    };

    (async () => {
      try {
        // Fail early (and readably) if the copied spec is missing.
        const res = await fetch(specUrl, { method: 'GET', cache: 'no-cache' });
        if (!res.ok) throw new Error(`${specUrl} returned HTTP ${res.status}`);

        const Scalar = await loadScalar();
        if (cancelled) return;

        host.innerHTML = '';

        if (Scalar?.createApiReference) {
          api = Scalar.createApiReference(host, config);
        } else {
          // Older CDN builds: configure via a <script id="api-reference"> tag and ask the
          // bundle to (re)scan the document.
          usedLegacy = true;
          const tag = document.createElement('script');
          tag.id = LEGACY_CONFIG_ID;
          tag.type = 'application/json';
          tag.dataset.url = specUrl;
          tag.dataset.configuration = JSON.stringify(config);
          host.appendChild(tag);
          document.dispatchEvent(new Event('scalar:reload-references'));
        }
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        if (api && typeof api.destroy === 'function') api.destroy();
        else if (usedLegacy) document.dispatchEvent(new Event('scalar:destroy-references'));
      } catch {
        /* ignore teardown errors */
      }
      host.innerHTML = '';
    };
  }, [specUrl, colorMode]);

  if (error) {
    return (
      <div className="container margin-vert--xl">
        <div className="alert alert--danger" role="alert">
          <h3>The REST reference could not be loaded</h3>
          <p>{error}</p>
          <p className="margin-bottom--none">
            You can still read the contract directly:{' '}
            <a href={specUrl} target="_blank" rel="noopener noreferrer">
              <code>openapi.yaml</code>
            </a>{' '}
            — or import it into Postman / Insomnia. See <Link to="/docs/intro">Getting started</Link>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {loading && (
        <div className="container margin-vert--xl api-loading" aria-live="polite">
          Loading API reference…
        </div>
      )}
      <div ref={hostRef} className="scalar-host" />
    </>
  );
}

export default function ApiReferencePage() {
  const specUrl = useBaseUrl('/openapi/openapi.yaml');
  return (
    <Layout
      title="REST API reference"
      description="Interactive OpenAPI reference for the Jasmen Water REST API."
      noFooter
    >
      <main className="api-reference-main">
        <BrowserOnly fallback={<div className="container margin-vert--xl">Loading API reference…</div>}>
          {() => <ScalarReference specUrl={specUrl} />}
        </BrowserOnly>
      </main>
    </Layout>
  );
}
