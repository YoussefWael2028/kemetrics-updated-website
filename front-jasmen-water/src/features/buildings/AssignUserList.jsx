import { useTranslation } from "react-i18next";
import {
  FaUser,
  FaEnvelope,
  FaMobile,
  FaUserPlus,
  FaSearch,
} from "react-icons/fa";

import Input from "../../ui/Input";
import Spinner from "../../ui/spinner/Spinner";
import Empty from "../../ui/Empty";
import InfiniteList from "../../ui/InfiniteList";

function AssignUserList({
  users,
  onAssign,
  isAssigning,
  searchTerm,
  onSearchChange,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
  isLoading,
}) {
  const [t] = useTranslation();

  if (isAssigning || isLoading) {
    return <Spinner height="h-64" />;
  }

  return (
    <div className="w-full max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold text-textColor">
        {t("buildings.assignUser")}
      </h2>

      {/* Search */}
      <div className="mb-6">
        <Input
          placeholder={t("buildings.searchUsers")}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          icon={<FaSearch />}
        />
      </div>

      {/* Users List */}
      <div className="mb-4 max-h-96 overflow-y-auto">
        <InfiniteList
          label={t("buildings.assignUser")}
          loadedCount={users.length}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isError={isFetchNextPageError}
          fetchNextPage={fetchNextPage}
          hideFooterWhenEmpty
          showBackToTop={false}
        >
          <div className="space-y-3">
            {users.length === 0 ? (
              <Empty message={t("buildings.noUnassignedUsers")} />
            ) : (
              users.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center justify-between rounded-lg border border-primary bg-primary p-4 shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
                      <FaUser className="text-lg text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-textColor">
                        {user.userName}
                      </h4>
                      <div className="mt-1 flex items-center gap-4 text-sm text-textColor opacity-70">
                        <div className="flex items-center gap-1">
                          <FaEnvelope className="text-blue-500" />
                          <span className="max-w-32 truncate">
                            {user.email}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FaMobile className="text-green-500" />
                          <span>{user.mobile}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onAssign(user._id)}
                    disabled={isAssigning}
                    className="transform rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 p-3 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:from-purple-600 hover:to-purple-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                    title={t("buildings.assign")}
                  >
                    <FaUserPlus className="text-lg" />
                    <span className="sr-only">{t("buildings.assign")}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </InfiniteList>
      </div>
    </div>
  );
}

export default AssignUserList;