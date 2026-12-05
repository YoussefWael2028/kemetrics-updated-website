import { useTranslation } from "react-i18next";
import {
  FaUser,
  FaMobile,
  FaEnvelope,
  FaHome,
  FaTrash,
  FaChartLine,
} from "react-icons/fa";
import { BiShow } from "react-icons/bi";
import { MdAnalytics } from "react-icons/md";
import { Link } from "react-router-dom";
import { useUser } from "../authentication/useUser";
import { useUnassignUserFromBuilding } from "./useBuildingDetails";
import toast from "react-hot-toast";
import { useLiveUnits, withLiveData } from "./map/useLiveUnits";
import { useStatusConfig } from "./map/useStatusConfig";
import { useNow } from "../../hooks/useNow";
import { NOW_TICK_MS } from "../../utils/constants";
import { getUnitStatus, toUnit } from "../../utils/unitStatus";
import StatusBadge from "./map/StatusBadge";
import InfiniteList from "../../ui/InfiniteList";
import { useChunkedList } from "../../hooks/useChunkedList";

function BuildingUsers({ users, buildingId }) {
  const [t] = useTranslation();
  const { user: currentUser } = useUser();
  const { unassignUser, isUnassigning } = useUnassignUserFromBuilding();
  const liveUnits = useLiveUnits();
  const { config } = useStatusConfig();
  const now = useNow(NOW_TICK_MS);
  const { visible, hasNextPage, fetchNextPage } = useChunkedList(users, {
    chunkSize: 12,
  });

  const handleUnassignUser = (userId, userName) => {
    if (window.confirm(t("buildings.unassignUserConfirm", { userName }))) {
      unassignUser(
        { userId },
        {
          onSuccess: () => {
            toast.success(t("buildings.userUnassignedSuccess"));
          },
          onError: (error) => {
            toast.error(
              error.response?.data?.error ||
                t("buildings.userUnassignedFailed"),
            );
          },
        },
      );
    }
  };

  if (!users || users.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary">
          <FaUser className="text-3xl text-textColor opacity-50" />
        </div>
        <p className="text-lg text-textColor opacity-70">
          {t("buildings.noUsersInBuilding")}
        </p>
      </div>
    );
  }

  return (
    <InfiniteList
      label={t("buildings.buildingUsers")}
      loadedCount={visible.length}
      hasNextPage={hasNextPage}
      fetchNextPage={fetchNextPage}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((rawUser) => {
          const user = withLiveData(rawUser, liveUnits);
          const { status, reason } = getUnitStatus(toUnit(user), config, now);
          return (
            <div
              key={user._id}
              className="rounded-lg border border-primary bg-primary p-5 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
                    <FaUser className="text-lg text-white" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="break-words text-lg font-semibold text-textColor">
                      {user.userName}
                    </h4>
                    <StatusBadge
                      status={status}
                      detail={reason ? t(`map.reason.${reason}`) : undefined}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/user/${user._id}`}
                    className="transform rounded-lg bg-blue-500 p-2 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:bg-blue-600 hover:shadow-xl"
                    title={t("general.view")}
                  >
                    <BiShow className="text-sm" />
                  </Link>

                  <Link
                    to={`/user/${user._id}/consumption`}
                    className="transform rounded-lg bg-indigo-500 p-2 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:bg-indigo-600 hover:shadow-xl"
                    title={t("users.consumption")}
                  >
                    <FaChartLine className="text-sm" />
                  </Link>

                  {currentUser?.other?.email === "Ashraf@mail.com" && (
                    <Link
                      to={`/clientDashboardForAdmin/${user._id}`}
                      className="transform rounded-lg bg-purple-500 p-2 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:bg-purple-600 hover:shadow-xl"
                      title={t("users.consumption")}
                    >
                      <MdAnalytics className="text-sm" />
                    </Link>
                  )}

                  <button
                    onClick={() => handleUnassignUser(user._id, user.userName)}
                    disabled={isUnassigning}
                    className="transform rounded-lg bg-red-500 p-2 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:bg-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                    title={t("buildings.unassignUser")}
                  >
                    <FaTrash className="text-sm" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-textColor opacity-70">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                    <FaEnvelope className="text-xs text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="truncate">{user.email}</span>
                </div>

                <div className="flex items-center gap-3 text-textColor opacity-70">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                    <FaMobile className="text-xs text-green-600 dark:text-green-400" />
                  </div>
                  <span>{user.mobile}</span>
                </div>

                <div className="flex items-center gap-3 text-textColor opacity-70">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                    <FaHome className="text-xs text-purple-600 dark:text-purple-400" />
                  </div>
                  <span>
                    {t("users.roomNumber")}: {user.roomNumber}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t border-primary pt-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-secondary p-2 text-center">
                    <div className="text-xs text-textColor opacity-70">
                      {t("users.limit")}
                    </div>
                    <div className="font-semibold text-textColor">
                      {user.limit || 0}
                    </div>
                  </div>
                  <div className="rounded-lg bg-secondary p-2 text-center">
                    <div className="text-xs text-textColor opacity-70">
                      {t("users.consumption")}
                    </div>
                    <div className="font-semibold text-textColor">
                      {user.consumption || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </InfiniteList>
  );
}

export default BuildingUsers;