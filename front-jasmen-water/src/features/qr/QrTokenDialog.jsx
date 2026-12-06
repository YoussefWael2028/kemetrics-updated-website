import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { QRCodeCanvas } from "qrcode.react";
import { FaCopy, FaDownload } from "react-icons/fa";
import dayjs from "dayjs";
import { useIssueQrToken } from "./useQrTokens";
import QrTokenList from "./QrTokenList";
import Button from "../../ui/Button";
import Heading from "../../ui/Heading";

const VALIDITY_OPTIONS = [
  { minutes: 15, key: "m15" },
  { minutes: 60, key: "h1" },
  { minutes: 1440, key: "h24" },
  { minutes: 10080, key: "d7" },
];

function QrTokenDialog({ user }) {
  const [t] = useTranslation();
  const canvasWrapRef = useRef(null);
  const [minutes, setMinutes] = useState(1440);
  const [singleUse, setSingleUse] = useState(true);
  const [label, setLabel] = useState("");
  const [issued, setIssued] = useState(null);

  const { mutate: issue, isPending } = useIssueQrToken(user?._id);

  function handleSubmit(event) {
    event.preventDefault();
    issue(
      {
        userId: user._id,
        expiresInMinutes: minutes,
        singleUse,
        ...(label.trim() ? { label: label.trim() } : {}),
      },
      {
        onSuccess: (data) => setIssued(data),
        onError: () => toast.error(t("qrLogin.admin.issueFailed")),
      },
    );
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(issued.qrPayload);
      toast.success(t("qrLogin.admin.copied"));
    } catch {
      toast.error(t("qrLogin.admin.copyFailed"));
    }
  }

  function downloadImage() {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `access-qr-${user?.userName || user?._id}.png`;
    link.click();
  }

  function createAnother() {
    setIssued(null);
    setLabel("");
  }

  return (
    <div className="flex flex-col gap-[18px] pt-[6px] text-start">
      <div className="pe-[40px]">
        <Heading>
          {t("qrLogin.admin.title", { name: user?.userName || user?.email })}
        </Heading>
        <p className="mt-[6px] text-sm text-mutedText">
          {t("qrLogin.admin.description")}
        </p>
      </div>

      {issued ? (
        <div className="flex flex-col items-center gap-[12px]">
          <div
            ref={canvasWrapRef}
            className="rounded-2xl border border-line bg-white p-[10px]"
          >
            <QRCodeCanvas
              value={issued.qrPayload}
              size={224}
              level="M"
              marginSize={1}
              fgColor="black"
              bgColor="white"
              role="img"
              aria-label={t("qrLogin.admin.codeLabel")}
            />
          </div>
          <p className="text-center text-sm font-semibold">
            {t("qrLogin.admin.validUntil", {
              date: dayjs(issued.expiresAt).format("YYYY-MM-DD HH:mm"),
            })}
            {" · "}
            {issued.singleUse
              ? t("qrLogin.admin.singleUse")
              : t("qrLogin.admin.reusable")}
          </p>
          <p
            role="note"
            className="max-w-[420px] rounded-xl border border-line p-[10px] text-center text-sm font-semibold"
          >
            {t("qrLogin.admin.shownOnce")}
          </p>
          <div className="grid w-full max-w-[560px] grid-cols-1 gap-[10px] sm:grid-cols-3">
            <Button
              variation="secondary"
              size="action"
              onClick={copyCode}
              className="whitespace-nowrap"
            >
              <FaCopy aria-hidden="true" />
              {t("qrLogin.admin.copy")}
            </Button>
            <Button
              variation="secondary"
              size="action"
              onClick={downloadImage}
              className="whitespace-nowrap"
            >
              <FaDownload aria-hidden="true" />
              {t("qrLogin.admin.download")}
            </Button>
            <Button
              size="action"
              onClick={createAnother}
              className="whitespace-nowrap"
            >
              {t("qrLogin.admin.another")}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-[14px]">
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="qr-validity"
                className="px-[4px] text-sm font-semibold"
              >
                {t("qrLogin.admin.validity")}
              </label>
              <select
                id="qr-validity"
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
                className="form-input min-h-[44px]"
              >
                {VALIDITY_OPTIONS.map(({ minutes: value, key }) => (
                  <option key={key} value={value}>
                    {t(`qrLogin.admin.validityOptions.${key}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="qr-label"
                className="px-[4px] text-sm font-semibold"
              >
                {t("qrLogin.admin.label")}
              </label>
              <input
                id="qr-label"
                type="text"
                maxLength={100}
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder={t("qrLogin.admin.labelPlaceholder")}
                className="form-input min-h-[44px]"
              />
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-start gap-[10px] rounded-xl border border-line bg-primary p-[12px] text-sm">
            <input
              type="checkbox"
              checked={singleUse}
              onChange={(event) => setSingleUse(event.target.checked)}
              className="mt-[2px] h-[18px] w-[18px] shrink-0 accent-colorBrand"
            />
            <span>
              <span className="block font-semibold">
                {t("qrLogin.admin.singleUseLabel")}
              </span>
              <span className="text-mutedText">
                {t("qrLogin.admin.singleUseHint")}
              </span>
            </span>
          </label>

          <Button type="submit" size="action" disabled={isPending}>
            {isPending ? t("general.loading") : t("qrLogin.admin.create")}
          </Button>
        </form>
      )}

      <div className="flex flex-col gap-[10px] border-t border-line pt-[14px]">
        <h3 className="text-base font-extrabold">
          {t("qrLogin.admin.existing")}
        </h3>
        <QrTokenList userId={user?._id} />
      </div>
    </div>
  );
}

export default QrTokenDialog;