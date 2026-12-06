import { CiEdit } from "react-icons/ci";
import { BiShow } from "react-icons/bi";
import { MdAnalytics } from "react-icons/md";
import { FaChartLine } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useUser } from "../authentication/useUser";

import AddEditUser from "./AddEditUser";
import DeleteUser from "./DeleteUser";
import QrTokenAction from "../qr/QrTokenAction";

function UserActions({ user, wrap = true }) {
  const [t] = useTranslation();
  const { user: currentUser } = useUser();

  return (
    <div
      className={`flex items-center gap-[10px] ${wrap ? "flex-wrap" : "flex-nowrap"}`}
    >
      <AddEditUser userToEdit={user}>
        <CiEdit className="action-style" />
      </AddEditUser>

      <DeleteUser userId={user?._id} />

      <QrTokenAction user={user} />

      <Link
        to={`/user/${user?._id}`}
        className="action-style"
        aria-label={t("general.view")}
      >
        <BiShow />
      </Link>

      <Link
        to={`/user/${user?._id}/consumption`}
        className="action-style"
        title={t("users.consumption")}
        aria-label={t("users.consumption")}
      >
        <FaChartLine />
      </Link>

      {currentUser?.other?.email === "Ashraf@mail.com" && (
        <Link
          to={`/clientDashboardForAdmin/${user?._id}`}
          className="action-style"
          title={t("users.consumption")}
          aria-label={t("users.consumption")}
        >
          <MdAnalytics />
        </Link>
      )}
    </div>
  );
}

export default UserActions;