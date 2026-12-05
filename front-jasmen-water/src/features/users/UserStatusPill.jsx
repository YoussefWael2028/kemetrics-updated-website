import { useTranslation } from "react-i18next";

function UserStatusPill({ status }) {
  const [t] = useTranslation();

  return (
    <span
      className={`${status ? "bg-green-700" : "bg-red-700"} inline-flex h-[28px] min-w-[44px] items-center justify-center rounded-full px-[10px] text-xs font-[600] text-white`}
    >
      {status ? t("general.on") : t("general.off")}
    </span>
  );
}

export default UserStatusPill;