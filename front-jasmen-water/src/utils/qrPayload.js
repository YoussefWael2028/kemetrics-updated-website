const SESSION_PREFIX = "jasmen-qr:session:";
const TOKEN_PREFIX = "jasmen-qr:token:";
const SESSION_CODE = /^[0-9a-f]{32}$/;
const TOKEN_VALUE = /^[A-Za-z0-9_-]{20,100}$/;

export function parseQrPayload(raw) {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) return { kind: null, value: "" };

  if (value.startsWith(SESSION_PREFIX)) {
    const code = value.slice(SESSION_PREFIX.length);
    return SESSION_CODE.test(code)
      ? { kind: "session", value: code }
      : { kind: null, value: "" };
  }

  if (value.startsWith(TOKEN_PREFIX)) {
    const token = value.slice(TOKEN_PREFIX.length);
    return TOKEN_VALUE.test(token)
      ? { kind: "token", value: token }
      : { kind: null, value: "" };
  }

  if (SESSION_CODE.test(value)) return { kind: "session", value };
  if (TOKEN_VALUE.test(value)) return { kind: "token", value };

  return { kind: null, value: "" };
}

export function buildTokenPayload(token) {
  return `${TOKEN_PREFIX}${token}`;
}