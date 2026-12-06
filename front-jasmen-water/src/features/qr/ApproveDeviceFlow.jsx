import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaCheckCircle, FaLaptop } from "react-icons/fa";
import dayjs from "dayjs";
import { parseQrPayload } from "../../utils/qrPayload";
import { describeDevice } from "../../utils/describeDevice";
import { useApproveQrSession, useQrSessionInfo } from "./useQrApproval";
import QrScanner from "./QrScanner";
import QrCountdown from "./QrCountdown";
import Button from "../../ui/Button";
import Spinner from "../../ui/spinner/Spinner";

function ApproveDeviceFlow() {
  const [t] = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState("");
  const [approved, setApproved] = useState(false);

  const initial = parseQrPayload(searchParams.get("code") ?? "");
  const code = initial.kind === "session" ? initial.value : "";

  const info = useQrSessionInfo(code);
  const { mutate: approve, isPending: isApproving } = useApproveQrSession();

  function loadCode(raw) {
    const parsed = parseQrPayload(raw);
    if (parsed.kind === "session") {
      setProblem("");
      setApproved(false);
      setSearchParams({ code: parsed.value }, { replace: true });
    } else if (parsed.kind === "token") {
      setProblem(t("qrLogin.approve.wrongKind"));
    } else {
      setProblem(t("qrLogin.approve.unrecognised"));
    }
  }

  function reset() {
    setPasted("");
    setProblem("");
    setApproved(false);
    setSearchParams({}, { replace: true });
  }

  function handleApprove() {
    approve(code, {
      onSuccess: () => {
        setApproved(true);
        toast.success(t("qrLogin.approve.approvedToast"));
      },
      onError: () => toast.error(t("qrLogin.approve.approveFailed")),
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    loadCode(pasted);
  }

  if (approved) {
    return (
      <section className="surface-card flex flex-col items-center gap-[14px] p-[24px] text-center">
        <FaCheckCircle
          aria-hidden="true"
          className="text-5xl text-green-600 dark:text-green-400"
        />
        <h2 className="text-lg font-extrabold">
          {t("qrLogin.approve.approvedTitle")}
        </h2>
        <p className="max-w-[420px] text-sm text-mutedText">
          {t("qrLogin.approve.approvedBody")}
        </p>
        <Button
          variation="secondary"
          size="action"
          onClick={reset}
          className="!w-auto"
        >
          {t("qrLogin.approve.scanAnother")}
        </Button>
      </section>
    );
  }

  if (code && info.isPending) return <Spinner height="h-[300px]" />;

  if (code && info.data) {
    const { browser, system } = describeDevice(info.data.requestUserAgent);
    const deviceName =
      [browser, system].filter(Boolean).join(" · ") ||
      t("qrLogin.approve.unknownDevice");

    return (
      <section className="surface-card flex flex-col gap-[16px] p-[20px] sm:p-[24px]">
        <div className="flex items-start gap-[12px]">
          <span
            aria-hidden="true"
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-primary text-xl text-brandText"
          >
            <FaLaptop />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold">
              {t("qrLogin.approve.requestTitle")}
            </h2>
            <p className="text-sm text-mutedText">
              {t("qrLogin.approve.requestBody")}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-[14px] gap-y-[8px] rounded-xl border border-line bg-primary p-[14px] text-sm">
          <dt className="font-semibold text-mutedText">
            {t("qrLogin.approve.device")}
          </dt>
          <dd className="min-w-0 break-words font-semibold">{deviceName}</dd>
          <dt className="font-semibold text-mutedText">
            {t("qrLogin.approve.address")}
          </dt>
          <dd className="min-w-0 break-all font-semibold" dir="ltr">
            {info.data.requestIp || "-"}
          </dd>
          <dt className="font-semibold text-mutedText">
            {t("qrLogin.approve.requestedAt")}
          </dt>
          <dd className="font-semibold">
            {dayjs(info.data.createdAt).format("HH:mm:ss")}
          </dd>
          <dt className="font-semibold text-mutedText">
            {t("qrLogin.approve.validFor")}
          </dt>
          <dd className="font-semibold">
            <QrCountdown expiresAt={info.data.expiresAt} />
          </dd>
        </dl>

        <p className="rounded-xl border border-line p-[12px] text-sm font-semibold">
          {t("qrLogin.approve.warning")}
        </p>

        <div className="flex flex-col gap-[10px] sm:flex-row-reverse">
          <Button size="action" onClick={handleApprove} disabled={isApproving}>
            {isApproving ? t("general.loading") : t("qrLogin.approve.approve")}
          </Button>
          <Button
            variation="secondary"
            size="action"
            onClick={reset}
            disabled={isApproving}
          >
            {t("qrLogin.approve.cancel")}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="surface-card flex flex-col gap-[16px] p-[20px] sm:p-[24px]">
      <p className="text-sm text-mutedText">{t("qrLogin.approve.intro")}</p>

      {code && info.isError && (
        <p
          role="alert"
          className="rounded-xl border border-red-600 p-[12px] text-sm font-semibold text-red-600 dark:border-red-400 dark:text-red-400"
        >
          {t("qrLogin.approve.invalid")}
        </p>
      )}

      <QrScanner onDetected={loadCode} />

      <div className="flex items-center gap-[10px] text-xs font-semibold uppercase text-mutedText">
        <span className="h-px flex-1 bg-line" />
        {t("qrLogin.token.or")}
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-[10px]">
        <label
          htmlFor="approve-code-input"
          className="px-[4px] text-sm font-semibold"
        >
          {t("qrLogin.approve.pasteLabel")}
        </label>
        <input
          id="approve-code-input"
          type="text"
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          dir="ltr"
          className="form-input min-h-[44px]"
          placeholder={t("qrLogin.approve.pastePlaceholder")}
        />
        <Button type="submit" size="action" disabled={!pasted.trim()}>
          {t("qrLogin.approve.continue")}
        </Button>
      </form>

      {problem && (
        <p
          role="alert"
          className="text-center text-sm font-semibold text-red-600 dark:text-red-400"
        >
          {problem}
        </p>
      )}
    </section>
  );
}

export default ApproveDeviceFlow;