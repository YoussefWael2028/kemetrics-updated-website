import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import dayjs from "dayjs";
import { getTokenStatus } from "../../utils/describeDevice";
import { useQrTokens, useRevokeQrToken } from "./useQrTokens";

const STATUS_STYLE = {
  active: "bg-green-700 text-white",
  used: "bg-slate-600 text-white",
  expired: "bg-slate-600 text-white",
  revoked: "bg-red-700 text-white",
};

function QrTokenList({ userId }) {
  const [t] = useTranslation();
  const { data, isPending, isError } = useQrTokens(userId);
  const {
    mutate: revoke,
    isPending: isRevoking,
    variables,
  } = useRevokeQrToken(userId);

  function handleRevoke(id) {
    revoke(id, {
      onSuccess: () => toast.success(t("qrLogin.admin.revoked")),
      onError: () => toast.error(t("qrLogin.admin.revokeFailed")),
    });
  }

  if (isPending)
    return <p className="text-sm text-mutedText">{t("general.loading")}</p>;
  if (isError)
    return (
      <p
        role="alert"
        className="text-sm font-semibold text-red-600 dark:text-red-400"
      >
        {t("qrLogin.admin.listFailed")}
      </p>
    );
  if (!data?.length)
    return (
      <p className="text-sm text-mutedText">{t("qrLogin.admin.noCodes")}</p>
    );

  return (
    <ul className="flex flex-col gap-[8px]">
      {data.map((token) => {
        const status = getTokenStatus(token);
        return (
          <li
            key={token._id}
            className="flex flex-wrap items-center justify-between gap-[8px] rounded-xl border border-line bg-primary p-[10px] text-sm"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">
                {token.label ||
                  dayjs(token.createdAt).format("YYYY-MM-DD HH:mm")}
              </p>
              <p className="text-xs text-mutedText">
                {t("qrLogin.admin.validUntil", {
                  date: dayjs(token.expiresAt).format("YYYY-MM-DD HH:mm"),
                })}
                {" · "}
                {token.singleUse
                  ? t("qrLogin.admin.singleUse")
                  : t("qrLogin.admin.reusable")}
              </p>
            </div>
            <div className="flex items-center gap-[8px]">
              <span
                className={`rounded-full px-[10px] py-[3px] text-xs font-bold ${STATUS_STYLE[status]}`}
              >
                {t(`qrLogin.admin.status.${status}`)}
              </span>
              {status === "active" && (
                <button
                  type="button"
                  disabled={isRevoking && variables === token._id}
                  onClick={() => handleRevoke(token._id)}
                  className="min-h-[44px] rounded-lg border border-line px-[12px] text-sm font-bold text-red-600 hover:bg-secondary disabled:opacity-60 dark:text-red-400"
                >
                  {t("qrLogin.admin.revoke")}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default QrTokenList;