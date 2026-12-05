import { useTranslation } from "react-i18next";

import UserActions from "./UserActions";
import UserStatusPill from "./UserStatusPill";

function UserCard({ user }) {
  const [t] = useTranslation();

  return (
    <article className="surface-card flex flex-col gap-[12px] p-[14px]">
      <div className="min-w-0">
        <h3 className="break-words text-base font-extrabold">
          {user?.userName}
        </h3>
        <p className="break-all text-sm text-mutedText">
          <bdi dir="ltr">{user?.email}</bdi>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-[10px] text-sm">
        <span className="text-mutedText">
          {t("users.roomNumber")}:{" "}
          <span className="font-semibold text-textColor">
            {user?.roomNumber ?? "-"}
          </span>
        </span>
        <UserStatusPill status={user?.status} />
      </div>

      <div className="border-t border-line pt-[12px]">
        <UserActions user={user} />
      </div>
    </article>
  );
}

export default UserCard;