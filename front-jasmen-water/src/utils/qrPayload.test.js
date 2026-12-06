import { describe, expect, it } from "vitest";
import { buildTokenPayload, parseQrPayload } from "./qrPayload";
import {
  describeDevice,
  formatCountdown,
  getTokenStatus,
} from "./describeDevice";

const CODE = "0123456789abcdef0123456789abcdef";
const TOKEN = "Zm9vYmFyYmF6cXV4Zm9vYmFyYmF6cXV4Zm9vYmFyYmE";

describe("parseQrPayload", () => {
  it("reads a session payload", () => {
    expect(parseQrPayload(`jasmen-qr:session:${CODE}`)).toEqual({
      kind: "session",
      value: CODE,
    });
  });

  it("reads a bare session code", () => {
    expect(parseQrPayload(` ${CODE} `)).toEqual({
      kind: "session",
      value: CODE,
    });
  });

  it("reads a token payload and a bare token", () => {
    expect(parseQrPayload(buildTokenPayload(TOKEN))).toEqual({
      kind: "token",
      value: TOKEN,
    });
    expect(parseQrPayload(TOKEN).kind).toBe("token");
  });

  it("rejects anything else", () => {
    expect(parseQrPayload("hello world").kind).toBeNull();
    expect(parseQrPayload("jasmen-qr:session:nothex").kind).toBeNull();
    expect(parseQrPayload("").kind).toBeNull();
    expect(parseQrPayload(null).kind).toBeNull();
  });
});

describe("describeDevice", () => {
  it("names the browser and system", () => {
    const agent =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
    expect(describeDevice(agent)).toEqual({
      browser: "Chrome",
      system: "Windows",
    });
    expect(describeDevice("")).toEqual({ browser: "", system: "" });
  });
});

describe("getTokenStatus", () => {
  const future = new Date(Date.now() + 60000).toISOString();
  const past = new Date(Date.now() - 60000).toISOString();

  it("derives the state of a token", () => {
    expect(getTokenStatus({ expiresAt: future })).toBe("active");
    expect(getTokenStatus({ expiresAt: past })).toBe("expired");
    expect(getTokenStatus({ expiresAt: future, revoked: true })).toBe(
      "revoked",
    );
    expect(
      getTokenStatus({ expiresAt: future, singleUse: true, usedAt: past }),
    ).toBe("used");
    expect(
      getTokenStatus({ expiresAt: future, singleUse: false, usedAt: past }),
    ).toBe("active");
  });
});

describe("formatCountdown", () => {
  it("formats minutes and seconds", () => {
    expect(formatCountdown(120000)).toBe("2:00");
    expect(formatCountdown(65000)).toBe("1:05");
    expect(formatCountdown(-5)).toBe("0:00");
  });
});