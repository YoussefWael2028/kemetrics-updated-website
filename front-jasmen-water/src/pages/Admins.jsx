import { useTranslation } from "react-i18next";

import { useUser } from "../features/authentication/useUser";
import { useAdmins, usePermissionCatalog } from "../features/admins/useAdmins";
import AdminList from "../features/admins/AdminList";
import CreateAdminForm from "../features/admins/CreateAdminForm";
import Heading from "../ui/Heading";
import Spinner from "../ui/spinner/Spinner";

const DEFAULT_PERMISSION_OPTIONS = [
  "users:read",
  "users:write",
  "buildings:read",
  "buildings:write",
  "consumption:read",
  "consumption:write",
  "billing:write",
  "dashboard:read",
  "settings:read",
];

function Admins() {
  const [t] = useTranslation();
  const { hasPermission, user } = useUser();

  const canManage = hasPermission("admins:manage");
  const canChooseSuperadmin = user?.adminRole === "superadmin";

  const { data, isPending } = useAdmins(canManage);
  const { data: catalog } = usePermissionCatalog(canManage);

  if (!canManage) {
    return (
      <div className="surface-card p-[16px]">
        <Heading>{t("admins.title")}</Heading>
        <p className="mt-[12px] text-textColor">{t("admins.noAccess")}</p>
      </div>
    );
  }

  if (isPending) return <Spinner />;

  return (
    <div className="flex flex-col gap-[20px]">
      <div className="surface-card p-[16px]">
        <Heading>{t("admins.title")}</Heading>
        <p className="mt-[8px] text-sm text-mutedText">
          {t("admins.subtitle")}
        </p>
      </div>

      <section className="surface-card flex flex-col gap-[12px] p-[16px]">
        <h2 className="text-lg font-extrabold">{t("admins.listTitle")}</h2>
        <AdminList admins={data?.admins || []} />
      </section>

      <section className="surface-card flex flex-col gap-[12px] p-[16px]">
        <h2 className="text-lg font-extrabold">{t("admins.createAdmin")}</h2>
        <CreateAdminForm
          permissionOptions={catalog?.permissions || DEFAULT_PERMISSION_OPTIONS}
          canChooseSuperadmin={canChooseSuperadmin}
        />
      </section>
    </div>
  );
}

export default Admins;