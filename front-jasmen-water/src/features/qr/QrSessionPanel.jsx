import { useTranslation } from "react-i18next";
import { QRCodeSVG } from "qrcode.react";
import { FaRedoAlt } from "react-icons/fa";
import { useFinishLogin } from "../authentication/useFinishLogin";
import { useQrSessionLogin } from "./useQrSessionLogin";
import QrCountdown from "./QrCountdown";
import Button from "../../ui/Button";
import Heading from "../../ui/Heading";

const STEPS = ["step1", "step2", "step3"];

function QrSessionPanel() {
  const [t] = useTranslation();
  const finishLogin = useFinishLogin();
  const { phase, session, refresh } = useQrSessionLogin({
    enabled: true,
    onLoggedIn: finishLogin,
  });

  const showCode = session && (phase === "waiting" || phase === "signingIn");
  const statusKey = {
    creating: "qrLogin.session.preparing",
    waiting: "qrLogin.session.waiting",
    signingIn: "qrLogin.session.signingIn",
  }[phase];

  return (
    <section
      aria-labelledby="qr-session-title"
      className="surface-card flex w-full animate-rise-in flex-col items-center gap-[16px] p-[24px] motion-reduce:animate-none sm:p-[28px]"
    >
      <div className="flex flex-col items-center gap-[6px] text-center">
        <Heading className="!text-xl">
          <span id="qr-session-title">{t("qrLogin.session.title")}</span>
        </Heading>
        <p className="text-sm text-mutedText">
          {t("qrLogin.session.subtitle")}
        </p>
      </div>

      <div className="flex h-[216px] w-[216px] items-center justify-center rounded-2xl border border-line bg-white p-[8px]">
        {showCode ? (
          <QRCodeSVG
            value={session.qrPayload}
            size={200}
            level="M"
            marginSize={1}
            fgColor="black"
            bgColor="white"
            role="img"
            aria-label={t("qrLogin.session.codeLabel")}
          />
        ) : phase === "error" ? (
          <FaRedoAlt aria-hidden="true" className="text-3xl text-slate-500" />
        ) : (
          <span
            aria-hidden="true"
            className="h-[40px] w-[40px] animate-spin rounded-full border-4 border-slate-300 border-t-slate-600 motion-reduce:animate-none"
          />
        )}
      </div>

      {phase === "error" ? (
        <>
          <p
            role="alert"
            className="text-center text-sm font-semibold text-red-600 dark:text-red-400"
          >
            {t("qrLogin.session.failed")}
          </p>
          <Button size="action" onClick={refresh}>
            <FaRedoAlt aria-hidden="true" />
            {t("qrLogin.session.retry")}
          </Button>
        </>
      ) : (
        <>
          <p className="text-center text-sm font-semibold" aria-live="polite">
            {t(statusKey)}
          </p>
          {showCode && phase === "waiting" && (
            <div className="flex flex-wrap items-center justify-center gap-x-[12px] gap-y-[8px] text-sm text-mutedText">
              <QrCountdown expiresAt={session.expiresAt} />
              <button
                type="button"
                onClick={refresh}
                className="inline-flex min-h-[44px] items-center gap-[6px] rounded-lg px-[10px] font-semibold text-brandText underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brandText"
              >
                <FaRedoAlt aria-hidden="true" className="text-xs" />
                {t("qrLogin.session.newCode")}
              </button>
            </div>
          )}
        </>
      )}

      <ol className="flex w-full list-none flex-col gap-[8px] rounded-xl border border-line bg-primary p-[14px] text-sm">
        {STEPS.map((step, index) => (
          <li key={step} className="flex items-start gap-[10px]">
            <span
              aria-hidden="true"
              className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white"
            >
              {index + 1}
            </span>
            <span>{t(`qrLogin.session.${step}`)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default QrSessionPanel;