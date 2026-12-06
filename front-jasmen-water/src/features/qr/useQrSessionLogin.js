import { useCallback, useEffect, useRef, useState } from "react";
import { createQrSession, pollQrSession } from "../../services/apiQr";

const POLL_INTERVAL_MS = 2500;

export function useQrSessionLogin({ enabled, onLoggedIn }) {
  const [phase, setPhase] = useState("creating");
  const [session, setSession] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const onLoggedInRef = useRef(onLoggedIn);

  useEffect(() => {
    onLoggedInRef.current = onLoggedIn;
  });

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;
    let timer;
    setPhase("creating");

    async function poll(current) {
      if (cancelled) return;
      if (Date.now() >= new Date(current.expiresAt).getTime()) {
        setAttempt((value) => value + 1);
        return;
      }

      try {
        const { status, data } = await pollQrSession({
          code: current.code,
          secret: current.secret,
        });
        if (cancelled) return;

        if (status === 410) {
          setAttempt((value) => value + 1);
          return;
        }

        if (data?.user) {
          setPhase("signingIn");
          try {
            onLoggedInRef.current(data);
          } catch {
            setPhase("error");
          }
          return;
        }

        timer = setTimeout(() => poll(current), POLL_INTERVAL_MS);
      } catch {
        if (cancelled) return;
        timer = setTimeout(() => poll(current), POLL_INTERVAL_MS * 2);
      }
    }

    createQrSession()
      .then((created) => {
        if (cancelled) return;
        setSession(created);
        setPhase("waiting");
        poll(created);
      })
      .catch(() => {
        if (!cancelled) setPhase("error");
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, attempt]);

  const refresh = useCallback(() => setAttempt((value) => value + 1), []);

  return { phase, session, refresh };
}