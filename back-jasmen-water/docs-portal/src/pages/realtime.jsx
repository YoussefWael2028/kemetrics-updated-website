import React, { useEffect, useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import BrowserOnly from '@docusaurus/BrowserOnly';
import CodeBlock from '@theme/CodeBlock';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import yaml from 'js-yaml';

/**
 * Realtime reference — a small, dependency-light AsyncAPI viewer.
 *
 * Why not @asyncapi/react-component? It drags in avsc and Node built-ins that need webpack 5
 * polyfill hacks. Our needs are simple: fetch YAML → resolve local $refs → render channels and
 * their messages. Supports AsyncAPI 3.x (channels.*.messages + operations) and 2.x
 * (channels.*.publish/subscribe.message).
 */

/* ───────────────────────────── $ref resolution ───────────────────────────── */

function decodePointerToken(t) {
  return decodeURIComponent(t).replace(/~1/g, '/').replace(/~0/g, '~');
}

/** Resolve a local JSON pointer like "#/components/messages/Hello". */
function resolvePointer(root, ref) {
  if (typeof ref !== 'string' || !ref.startsWith('#')) return undefined;
  const parts = ref.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodePointerToken);
  let node = root;
  for (const p of parts) {
    if (node == null || typeof node !== 'object') return undefined;
    node = node[p];
  }
  return node;
}

/** Follow a $ref chain (a $ref that points at another $ref) with a cycle guard. */
function deref(root, node) {
  const seen = new Set();
  let current = node;
  while (current && typeof current === 'object' && typeof current.$ref === 'string') {
    if (seen.has(current.$ref)) return { $circular: current.$ref };
    seen.add(current.$ref);
    const target = resolvePointer(root, current.$ref);
    if (target === undefined) return { $unresolved: current.$ref };
    current = target;
  }
  return current;
}

/**
 * Deep-resolve every $ref under `node`. `stack` holds the refs on the current path so that a
 * schema referencing itself renders as { $circular: ref } instead of recursing forever.
 */
function deepResolve(root, node, stack = []) {
  if (Array.isArray(node)) return node.map((n) => deepResolve(root, n, stack));
  if (!node || typeof node !== 'object') return node;

  if (typeof node.$ref === 'string') {
    const ref = node.$ref;
    if (stack.includes(ref)) return { $circular: ref };
    const target = resolvePointer(root, ref);
    if (target === undefined) return { $unresolved: ref };
    return deepResolve(root, target, [...stack, ref]);
  }

  const out = {};
  for (const [k, v] of Object.entries(node)) out[k] = deepResolve(root, v, stack);
  return out;
}

/* ───────────────────────────── example synthesis ───────────────────────────── */

function exampleFromSchema(schema, depth = 0) {
  if (!schema || typeof schema !== 'object' || depth > 8) return null;
  if (schema.$circular) return `<circular ${schema.$circular}>`;
  if (schema.const !== undefined) return schema.const;
  if (schema.example !== undefined) return schema.example;
  if (Array.isArray(schema.examples) && schema.examples.length) return schema.examples[0];
  if (schema.default !== undefined) return schema.default;
  if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0];
  const variant = schema.oneOf?.[0] || schema.anyOf?.[0];
  if (variant) return exampleFromSchema(variant, depth + 1);
  if (Array.isArray(schema.allOf)) {
    return schema.allOf.reduce((acc, s) => {
      const v = exampleFromSchema(s, depth + 1);
      return v && typeof v === 'object' && !Array.isArray(v) ? { ...acc, ...v } : acc;
    }, {});
  }
  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  switch (type) {
    case 'object':
    case undefined: {
      if (!schema.properties) return type === 'object' ? {} : null;
      const obj = {};
      for (const [k, v] of Object.entries(schema.properties)) obj[k] = exampleFromSchema(v, depth + 1);
      return obj;
    }
    case 'array':
      return [exampleFromSchema(schema.items, depth + 1)];
    case 'string':
      return schema.format === 'date-time' ? '2026-01-01T00:00:00.000Z' : 'string';
    case 'integer':
    case 'number':
      return schema.minimum ?? 0;
    case 'boolean':
      return true;
    default:
      return null;
  }
}

/* ───────────────────────────── normalisation ───────────────────────────── */

const DIRECTION_LABELS = {
  'client-to-server': { label: 'Client → Server', cls: 'rt-badge--send' },
  'server-to-client': { label: 'Server → Client', cls: 'rt-badge--receive' },
  'device-to-server': { label: 'Meter → Server', cls: 'rt-badge--device' },
  'server-to-device': { label: 'Server → Meter', cls: 'rt-badge--device' },
};

/** Turn a parsed AsyncAPI doc (2.x or 3.x) into a flat, render-ready structure. */
function normalise(doc) {
  const version = String(doc.asyncapi || '');
  const isV3 = version.startsWith('3');
  const channels = [];

  for (const [channelKey, rawChannel] of Object.entries(doc.channels || {})) {
    const channel = deref(doc, rawChannel) || {};
    const address = isV3 ? channel.address ?? channelKey : channelKey;
    const messages = [];

    if (isV3) {
      // Map message → operations that use it (backend perspective).
      const opsByMessage = {};
      for (const [opId, rawOp] of Object.entries(doc.operations || {})) {
        const op = deref(doc, rawOp) || {};
        const opChannelRef = op.channel?.$ref;
        if (opChannelRef !== `#/channels/${channelKey}`) continue;
        for (const m of op.messages || []) {
          const key = String(m.$ref || '').split('/').pop();
          (opsByMessage[key] ||= []).push({ id: opId, action: op.action, title: op.title });
        }
      }
      for (const [msgKey, rawMsg] of Object.entries(channel.messages || {})) {
        messages.push({ key: msgKey, msg: deepResolve(doc, rawMsg), operations: opsByMessage[msgKey] || [] });
      }
    } else {
      for (const action of ['publish', 'subscribe']) {
        const op = channel[action];
        if (!op?.message) continue;
        const msgs = op.message.oneOf || [op.message];
        msgs.forEach((m, i) => {
          const resolved = deepResolve(doc, m);
          messages.push({
            key: resolved.name || `${action}-${i}`,
            msg: resolved,
            operations: [{ id: op.operationId || action, action, title: op.summary }],
          });
        });
      }
    }

    channels.push({
      key: channelKey,
      address,
      title: channel.title,
      description: channel.description,
      parameters: deepResolve(doc, channel.parameters || {}),
      servers: (channel.servers || []).map((s) => (s.$ref ? String(s.$ref).split('/').pop() : s)),
      messages,
    });
  }

  return {
    version,
    info: doc.info || {},
    servers: doc.servers || {},
    channels,
  };
}

/* ───────────────────────────── rendering ───────────────────────────── */

/** Minimal inline markdown: `code`, **bold**, blank-line paragraphs and "* " bullet lists. */
function Inline({ text }) {
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

function Prose({ text }) {
  if (!text) return null;
  const blocks = String(text).trim().split(/\n\s*\n/);
  return blocks.map((block, i) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isList = lines.length > 0 && /^[*-] /.test(lines[0]);
    if (!isList) {
      return (
        <p key={i}>
          <Inline text={lines.join(' ')} />
        </p>
      );
    }
    // Bullet list; non-bullet lines are wrapped continuations of the previous item.
    const items = [];
    for (const l of lines) {
      if (/^[*-] /.test(l)) items.push(l.slice(2));
      else items[items.length - 1] += ` ${l}`;
    }
    return (
      <ul key={i}>
        {items.map((item, j) => (
          <li key={j}>
            <Inline text={item} />
          </li>
        ))}
      </ul>
    );
  });
}

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function MessageCard({ channelKey, item }) {
  const { msg, operations } = item;
  const name = msg.name || item.key;
  const direction = DIRECTION_LABELS[msg['x-direction']];
  const examples = Array.isArray(msg.examples) ? msg.examples : [];
  const synthesized = useMemo(() => exampleFromSchema(msg.payload), [msg.payload]);

  return (
    <article className="rt-message" id={`${slug(channelKey)}-${slug(name)}`}>
      <header className="rt-message__header">
        <code className="rt-message__name">{name}</code>
        {direction && <span className={`rt-badge ${direction.cls}`}>{direction.label}</span>}
        {operations.map((op) => (
          <span key={op.id} className="rt-badge rt-badge--op" title={op.title || op.id}>
            backend {op.action}
          </span>
        ))}
      </header>
      {msg.summary && (
        <p className="rt-message__summary">
          <Inline text={msg.summary} />
        </p>
      )}
      {msg.description && <Prose text={msg.description} />}

      {examples.length > 0 ? (
        examples.map((ex, i) => (
          <CodeBlock key={i} language="json" title={`Example${ex.name ? ` — ${ex.name}` : ''}`}>
            {JSON.stringify(ex.payload, null, 2)}
          </CodeBlock>
        ))
      ) : (
        <CodeBlock language="json" title="Example (generated from schema)">
          {JSON.stringify(synthesized, null, 2)}
        </CodeBlock>
      )}

      <details className="rt-schema">
        <summary>Payload schema</summary>
        <CodeBlock language="json">{JSON.stringify(msg.payload ?? null, null, 2)}</CodeBlock>
      </details>
    </article>
  );
}

function AsyncApiView({ specUrl }) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(specUrl, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`${specUrl} returned HTTP ${res.status}`);
        const doc = yaml.load(await res.text());
        if (!doc || typeof doc !== 'object' || !doc.asyncapi) {
          throw new Error('The file is not an AsyncAPI document (missing "asyncapi" field).');
        }
        if (!cancelled) setState({ status: 'ready', model: normalise(doc) });
      } catch (err) {
        if (!cancelled) setState({ status: 'error', error: err instanceof Error ? err.message : String(err) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [specUrl]);

  if (state.status === 'loading') {
    return <p aria-live="polite">Loading realtime reference…</p>;
  }

  if (state.status === 'error') {
    return (
      <div className="alert alert--danger" role="alert">
        <h3>The realtime reference could not be loaded</h3>
        <p>{state.error}</p>
        <p className="margin-bottom--none">
          Read the raw contract instead:{' '}
          <a href={specUrl} target="_blank" rel="noopener noreferrer">
            <code>asyncapi.yaml</code>
          </a>
          , or follow the <Link to="/docs/guides/realtime-quickstart">Realtime quickstart</Link>.
        </p>
      </div>
    );
  }

  const { info, version, servers, channels } = state.model;

  return (
    <div className="row">
      <aside className="col col--3 rt-toc">
        <nav aria-label="Channels and messages">
          <p className="rt-toc__title">Channels</p>
          <ul>
            {channels.map((ch) => (
              <li key={ch.key}>
                <a href={`#${slug(ch.key)}`}>{ch.title || ch.address}</a>
                <ul>
                  {ch.messages.map((m) => {
                    const name = m.msg.name || m.key;
                    return (
                      <li key={m.key}>
                        <a href={`#${slug(ch.key)}-${slug(name)}`}>
                          <code>{name}</code>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          <p className="rt-toc__raw">
            <a href={specUrl} target="_blank" rel="noopener noreferrer">
              Raw asyncapi.yaml
            </a>
          </p>
        </nav>
      </aside>

      <div className="col col--9">
        <header className="margin-bottom--lg">
          <h1>{info.title || 'Realtime API'}</h1>
          <p className="rt-meta">
            Version <code>{info.version}</code> · AsyncAPI <code>{version}</code>
          </p>
          <Prose text={info.description} />
        </header>

        {Object.keys(servers).length > 0 && (
          <section className="margin-bottom--xl">
            <h2>Servers</h2>
            <div className="rt-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Protocol</th>
                    <th>Host</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(servers).map(([name, s]) => (
                    <tr key={name}>
                      <td>
                        <code>{name}</code>
                      </td>
                      <td>{s.protocol}</td>
                      <td>
                        <code>{s.host || s.url}</code>
                      </td>
                      <td>
                        <Prose text={s.description} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {channels.map((ch) => (
          <section key={ch.key} className="rt-channel" id={slug(ch.key)}>
            <h2>
              {ch.title || ch.key} <code className="rt-channel__address">{ch.address}</code>
            </h2>
            {ch.servers.length > 0 && (
              <p className="rt-meta">
                Servers:{' '}
                {ch.servers.map((s) => (
                  <code key={s} className="margin-right--sm">
                    {s}
                  </code>
                ))}
              </p>
            )}
            <Prose text={ch.description} />
            {Object.keys(ch.parameters).length > 0 && (
              <ul>
                {Object.entries(ch.parameters).map(([p, def]) => (
                  <li key={p}>
                    <code>{`{${p}}`}</code> — <Inline text={def?.description || ''} />
                  </li>
                ))}
              </ul>
            )}
            {ch.messages.map((m) => (
              <MessageCard key={m.key} channelKey={ch.key} item={m} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function RealtimePage() {
  const specUrl = useBaseUrl('/asyncapi/asyncapi.yaml');
  return (
    <Layout
      title="Realtime API reference"
      description="Socket.IO events and MQTT topics for live Jasmen Water meter data."
    >
      <main className="container margin-vert--lg">
        <BrowserOnly fallback={<p>Loading realtime reference…</p>}>{() => <AsyncApiView specUrl={specUrl} />}</BrowserOnly>
      </main>
    </Layout>
  );
}
