import { useTranslation } from "react-i18next";

function AdminList({ admins }) {
  const [t] = useTranslation();

  if (!admins.length) {
    return <p className="text-sm text-mutedText">{t("admins.noAdmins")}</p>;
  }

  return (
    <ul className="flex flex-col gap-[10px]">
      {admins.map((admin) => (
        <li
          key={admin._id}
          className="flex flex-wrap items-center justify-between gap-[10px] rounded-xl border border-line bg-primary p-[12px]"
        >
          <div className="min-w-0 flex-1">
            <p className="break-words font-bold">{admin.userName}</p>
            <p className="break-all text-sm text-mutedText">
              <bdi dir="ltr">{admin.email}</bdi>
            </p>
          </div>
          <span
            className={`inline-flex min-h-[28px] items-center rounded-full px-[12px] text-xs font-bold ${
              admin.role === "superadmin"
                ? "bg-brand-gradient text-white"
                : "border border-line bg-secondary text-textColor"
            }`}
          >
            {t(
              admin.role === "superadmin"
                ? "admins.roles.superadmin.name"
                : "admins.roles.admin.badge",
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default AdminList;