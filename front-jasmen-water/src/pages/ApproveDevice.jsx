import { useTranslation } from "react-i18next";
import ApproveDeviceFlow from "../features/qr/ApproveDeviceFlow";
import Heading from "../ui/Heading";

function ApproveDevice() {
  const [t] = useTranslation();

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-[16px]">
      <Heading>{t("qrLogin.approve.title")}</Heading>
      <ApproveDeviceFlow />
    </div>
  );
}

export default ApproveDevice;