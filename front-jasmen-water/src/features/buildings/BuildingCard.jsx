import { CiEdit } from "react-icons/ci";
import { BiShow } from "react-icons/bi";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import AddEditBuilding from "./AddEditBuilding";
import DeleteBuilding from "./DeleteBuilding";
import Tooltip from "../../ui/Tooltip";
import { baseURL } from "../../services/axios";

function BuildingCard({ building }) {
  const [t] = useTranslation();

  return (
    <div className="group relative mx-auto h-full w-full min-w-0 max-w-sm">
      {/* Building Shape Container */}
      <div className="hover:shadow-3xl relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-primary bg-primary shadow-2xl transition-all duration-500 hover:-translate-y-2">
        {/* Building Facade */}
        <div className="flex-1 px-4 pb-4 pt-4">
          {/* Building Logo/Image */}
          <div className="mb-3 flex justify-center">
            {building?.buildingLogo ? (
              <div className="relative">
                <img
                  src={`${baseURL}${building.buildingLogo}`}
                  alt={`${building.buildingName} logo`}
                  className="h-16 w-16 rounded-full border-4 border-secondary object-cover shadow-lg"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 shadow-lg">
                  <span className="text-xs font-bold text-white">
                    {building?.userCount || 0}
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-primary bg-secondary shadow-lg">
                  <span className="text-xs font-medium text-textColor opacity-50">
                    {t("buildings.noImage")}
                  </span>
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 shadow-lg">
                  <span className="text-xs font-bold text-white">
                    {building?.userCount || 0}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Building Name */}
          <div className="mb-3 px-2 text-center">
            <Tooltip content={building?.buildingName}>
              <h3 className="mb-2 cursor-help break-words text-lg font-bold text-textColor transition-colors duration-200 group-hover:text-brandText">
                {building?.buildingName}
              </h3>
            </Tooltip>
          </div>

          {/* Building Details - Windows Style */}
          <div className="mb-3 space-y-1.5">
            {building?.buildingCode && (
              <div className="rounded-lg bg-secondary p-2.5 shadow-inner">
                <div className="flex items-start gap-2 text-xs">
                  <div className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500"></div>
                  <div className="min-w-0 flex-1">
                    <span className="mb-1 block font-medium text-textColor opacity-70">
                      {t("buildings.buildingCode")}:
                    </span>
                    <Tooltip content={building.buildingCode}>
                      <span className="block cursor-help break-words font-semibold text-textColor">
                        {building.buildingCode}
                      </span>
                    </Tooltip>
                  </div>
                </div>
              </div>
            )}

            {building?.buildingAddress && (
              <div className="rounded-lg bg-secondary p-2.5 shadow-inner">
                <div className="flex items-start gap-2 text-xs">
                  <div className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-500"></div>
                  <div className="min-w-0 flex-1">
                    <span className="mb-1 block font-medium text-textColor opacity-70">
                      {t("buildings.buildingAddress")}:
                    </span>
                    <Tooltip content={building.buildingAddress}>
                      <span className="block cursor-help break-words font-semibold text-textColor">
                        {building.buildingAddress}
                      </span>
                    </Tooltip>
                  </div>
                </div>
              </div>
            )}

            {building?.buildingDescription && (
              <div className="rounded-lg bg-secondary p-2.5 shadow-inner">
                <div className="flex items-start gap-2 text-xs">
                  <div className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-purple-500"></div>
                  <div className="min-w-0 flex-1">
                    <span className="mb-1 block font-medium text-textColor opacity-70">
                      {t("buildings.buildingDescription")}:
                    </span>
                    <Tooltip content={building.buildingDescription}>
                      <span className="line-clamp-3 block cursor-help break-words font-semibold text-textColor">
                        {building.buildingDescription}
                      </span>
                    </Tooltip>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Building Base - User Count */}
          <div className="mb-3 flex justify-center">
            <Tooltip
              content={`${t("buildings.userCount")}: ${building?.userCount || 0}`}
            >
              <div className="max-w-full cursor-help rounded-full bg-gradient-to-r from-blue-500 to-purple-600 px-3 py-1 text-xs font-semibold text-white shadow-lg">
                <span className="block truncate">
                  {t("buildings.userCount")}: {building?.userCount || 0}
                </span>
              </div>
            </Tooltip>
          </div>
        </div>

        {/* Building Foundation - Action Buttons */}
        <div className="mt-auto rounded-b-xl border-t border-primary bg-primary px-3 py-2">
          <div className="flex justify-center gap-2">
            <AddEditBuilding buildingToEdit={building}>
              <button className="flex h-[44px] w-[44px] transform items-center justify-center rounded-lg bg-blue-500 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:bg-blue-600 hover:shadow-xl sm:h-[36px] sm:w-[36px]">
                <CiEdit className="text-sm" />
                <span className="sr-only">{t("buildings.editBuilding")}</span>
              </button>
            </AddEditBuilding>

            <DeleteBuilding buildingId={building?._id} />

            <Link
              to={`/building/${building?._id}`}
              className="flex h-[44px] w-[44px] transform items-center justify-center rounded-lg bg-green-500 text-white shadow-lg transition-all duration-200 hover:scale-110 hover:bg-green-600 hover:shadow-xl sm:h-[36px] sm:w-[36px]"
            >
              <BiShow className="text-sm" />
              <span className="sr-only">{t("general.view")}</span>
            </Link>
          </div>
        </div>

        {/* Building Windows Effect */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-4 top-12 h-2 w-2 rounded-full bg-blue-300 opacity-60 dark:bg-blue-500"></div>
          <div className="absolute right-4 top-12 h-2 w-2 rounded-full bg-blue-300 opacity-60 dark:bg-blue-500"></div>
          <div className="absolute left-4 top-16 h-2 w-2 rounded-full bg-blue-300 opacity-60 dark:bg-blue-500"></div>
          <div className="absolute right-4 top-16 h-2 w-2 rounded-full bg-blue-300 opacity-60 dark:bg-blue-500"></div>
        </div>

        {/* Hover Effect Overlay */}
        <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-blue-50/0 via-purple-50/0 to-pink-50/0 transition-all duration-300 group-hover:from-blue-50/20 group-hover:via-purple-50/20 group-hover:to-pink-50/20 dark:group-hover:from-blue-900/10 dark:group-hover:via-purple-900/10 dark:group-hover:to-pink-900/10"></div>
      </div>
    </div>
  );
}

export default BuildingCard;