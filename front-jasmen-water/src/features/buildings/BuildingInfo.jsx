import { useTranslation } from "react-i18next";
import { FaMapMarkerAlt, FaCode, FaInfoCircle, FaImage } from "react-icons/fa";
import { baseURL } from "../../services/axios";

function BuildingInfo({ building }) {
  const [t] = useTranslation();

  return (
    <div className="surface-card p-[10px]">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Building Logo */}
        {building.buildingLogo && (
          <div className="flex flex-col items-center">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-textColor">
              <FaImage className="text-blue-500" />
              {t("buildings.buildingLogo")}
            </h3>
            <img
              src={`${baseURL}${building.buildingLogo}`}
              alt={`${building.buildingName} logo`}
              className="h-32 w-32 rounded-lg border-4 border-secondary object-cover shadow-lg"
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "flex";
              }}
            />
            <div className="hidden h-32 w-32 items-center justify-center rounded-lg border-4 border-primary bg-primary shadow-lg">
              <span className="text-sm font-medium text-textColor opacity-50">
                {t("buildings.noImage")}
              </span>
            </div>
          </div>
        )}

        {/* Building Details */}
        <div className="space-y-4">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-textColor">
            <FaInfoCircle className="text-blue-500" />
            {t("buildings.buildingInformation")}
          </h3>

          <div className="space-y-3">
            {building.buildingCode && (
              <div className="flex items-center gap-3 rounded-lg bg-primary p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                  <FaCode className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-textColor opacity-70">
                    {t("buildings.buildingCode")}
                  </div>
                  <div className="font-semibold text-textColor">
                    {building.buildingCode}
                  </div>
                </div>
              </div>
            )}

            {building.buildingAddress && (
              <div className="flex items-center gap-3 rounded-lg bg-primary p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                  <FaMapMarkerAlt className="text-green-600 dark:text-green-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-textColor opacity-70">
                    {t("buildings.buildingAddress")}
                  </div>
                  <div className="break-words font-semibold text-textColor">
                    {building.buildingAddress}
                  </div>
                </div>
              </div>
            )}

            {building.buildingDescription && (
              <div className="flex items-start gap-3 rounded-lg bg-primary p-4">
                <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                  <FaInfoCircle className="text-purple-600 dark:text-purple-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-textColor opacity-70">
                    {t("buildings.buildingDescription")}
                  </div>
                  <div className="whitespace-pre-line break-words font-semibold text-textColor">
                    {building.buildingDescription}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BuildingInfo;