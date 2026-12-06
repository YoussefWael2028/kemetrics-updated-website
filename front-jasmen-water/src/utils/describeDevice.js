const BROWSERS = [
  ["Edg/", "Edge"],
  ["OPR/", "Opera"],
  ["Firefox/", "Firefox"],
  ["Chrome/", "Chrome"],
  ["Safari/", "Safari"],
];

const SYSTEMS = [
  ["Windows", "Windows"],
  ["Android", "Android"],
  ["iPhone", "iOS"],
  ["iPad", "iOS"],
  ["Mac OS X", "macOS"],
  ["Linux", "Linux"],
];

export function describeDevice(userAgent) {
  const agent = typeof userAgent === "string" ? userAgent : "";
  const browser = BROWSERS.find(([marker]) => agent.includes(marker))?.[1];
  const system = SYSTEMS.find(([marker]) => agent.includes(marker))?.[1];
  return { browser: browser ?? "", system: system ?? "" };
}

export function getTokenStatus(token, now = Date.now()) {
  if (token?.revoked) return "revoked";
  if (new Date(token?.expiresAt).getTime() <= now) return "expired";
  if (token?.singleUse && token?.usedAt) return "used";
  return "active";
}

export function formatCountdown(msLeft) {
  const total = Math.max(0, Math.ceil(msLeft / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}