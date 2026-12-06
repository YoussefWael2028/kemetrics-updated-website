import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaCamera, FaStop } from "react-icons/fa";
import Button from "../../ui/Button";

const SCAN_INTERVAL_MS = 140;
const MAX_FRAME_WIDTH = 520;

function isCameraAvailable() {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

function QrScanner({ onDetected }) {
  const [t] = useTranslation();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const runRef = useRef(0);
  const onDetectedRef = useRef(onDetected);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    onDetectedRef.current = onDetected;
  });

  const stop = useCallback(() => {
    runRef.current += 1;
    clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  useEffect(() => stop, [stop]);

  async function start() {
    if (!isCameraAvailable()) {
      setStatus("unsupported");
      return;
    }

    stop();
    const run = runRef.current;
    setStatus("starting");

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
    } catch (error) {
      if (run === runRef.current) {
        setStatus(error?.name === "NotAllowedError" ? "denied" : "error");
      }
      return;
    }

    if (run !== runRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    streamRef.current = stream;
    const video = videoRef.current;
    video.srcObject = stream;

    try {
      await video.play();
      const { default: jsQR } = await import("jsqr");
      if (run !== runRef.current) return;
      setStatus("scanning");

      const canvas = canvasRef.current;
      const context = canvas.getContext("2d", { willReadFrequently: true });

      const tick = () => {
        if (run !== runRef.current) return;
        if (video.readyState >= 2 && video.videoWidth) {
          const scale = Math.min(1, MAX_FRAME_WIDTH / video.videoWidth);
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frame = context.getImageData(0, 0, canvas.width, canvas.height);
          const found = jsQR(frame.data, frame.width, frame.height, {
            inversionAttempts: "dontInvert",
          });
          if (found?.data) {
            stop();
            setStatus("idle");
            onDetectedRef.current(found.data);
            return;
          }
        }
        timerRef.current = setTimeout(tick, SCAN_INTERVAL_MS);
      };
      tick();
    } catch {
      if (run === runRef.current) {
        stop();
        setStatus("error");
      }
    }
  }

  function stopScanning() {
    stop();
    setStatus("idle");
  }

  const isActive = status === "starting" || status === "scanning";
  const messageKey = {
    unsupported: "qrLogin.scanner.unsupported",
    denied: "qrLogin.scanner.denied",
    error: "qrLogin.scanner.error",
  }[status];

  return (
    <div className="flex flex-col gap-[10px]">
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-xl border border-line bg-primary ${
          isActive ? "" : "hidden"
        }`}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          aria-label={t("qrLogin.scanner.preview")}
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[14%] rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
        />
        {status === "starting" && (
          <p className="absolute inset-x-0 bottom-0 bg-black/60 p-[8px] text-center text-sm font-semibold text-white">
            {t("qrLogin.scanner.starting")}
          </p>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />

      {isActive ? (
        <>
          <p className="text-center text-sm text-mutedText" aria-live="polite">
            {t("qrLogin.scanner.pointAtCode")}
          </p>
          <Button variation="secondary" size="action" onClick={stopScanning}>
            <FaStop aria-hidden="true" />
            {t("qrLogin.scanner.stop")}
          </Button>
        </>
      ) : (
        <Button variation="secondary" size="action" onClick={start}>
          <FaCamera aria-hidden="true" />
          {t("qrLogin.scanner.start")}
        </Button>
      )}

      {messageKey && (
        <p
          role="alert"
          className="text-sm font-semibold text-red-600 dark:text-red-400"
        >
          {t(messageKey)}
        </p>
      )}
    </div>
  );
}

export default QrScanner;