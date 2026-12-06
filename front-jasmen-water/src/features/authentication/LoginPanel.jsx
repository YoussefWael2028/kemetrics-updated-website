import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MdPassword, MdQrCode2, MdQrCodeScanner } from "react-icons/md";
import LoginForm from "./LoginForm";
import QrSessionPanel from "../qr/QrSessionPanel";
import TokenLoginPanel from "../qr/TokenLoginPanel";
import SegmentedToggle from "../../ui/SegmentedToggle";

function LoginPanel() {
  const [t] = useTranslation();
  const [method, setMethod] = useState("password");

  const options = [
    {
      value: "password",
      label: t("qrLogin.methods.password"),
      icon: MdPassword,
    },
    { value: "qr", label: t("qrLogin.methods.qr"), icon: MdQrCode2 },
    {
      value: "token",
      label: t("qrLogin.methods.token"),
      icon: MdQrCodeScanner,
    },
  ];

  return (
    <div className="flex w-full max-w-[440px] flex-col gap-[14px]">
      <SegmentedToggle
        options={options}
        value={method}
        onChange={setMethod}
        label={t("qrLogin.methods.label")}
        hideIconsOnNarrow
      />
      {method === "password" && <LoginForm />}
      {method === "qr" && <QrSessionPanel />}
      {method === "token" && <TokenLoginPanel />}
    </div>
  );
}

export default LoginPanel;