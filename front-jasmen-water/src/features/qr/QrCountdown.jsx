import { useTranslation } from "react-i18next";
import { useNow } from "../../hooks/useNow";
import { formatCountdown } from "../../utils/describeDevice";

function QrCountdown({ expiresAt, className = "" }) {
  const [t] = useTranslation();
  const now = useNow(1000);
  const msLeft = new Date(expiresAt).getTime() - now;

  return (
    <span role="timer" className={className}>
      {t("qrLogin.expiresIn", { time: formatCountdown(msLeft) })}
    </span>
  );
}

export default QrCountdown;