import { useTranslation } from "react-i18next";

import {
  getPermissionTranslationKeys,
  groupPermissions,
  isSensitivePermission,
} from "./permissionLabels";

function PermissionPicker({ options, selected, onChange }) {
  const [t] = useTranslation();
  const groups = groupPermissions(options);

  const selectGroup = (keys) => {
    const missing = keys.filter((key) => !selected.includes(key));
    onChange([...selected, ...missing]);
  };

  const clearGroup = (keys) => {
    onChange(selected.filter((key) => !keys.includes(key)));
  };

  const toggle = (key) => {
    onChange(
      selected.includes(key)
        ? selected.filter((item) => item !== key)
        : [...selected, key],
    );
  };

  return (
    <div className="flex flex-col gap-[12px]">
      <div>
        <h3 className="text-base font-extrabold">
          {t("admins.permissions.title")}
        </h3>
        <p className="text-sm text-mutedText">
          {t("admins.permissions.subtitle")}
        </p>
      </div>

      <div className="grid gap-[12px] md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => {
          const selectedCount = group.keys.filter((key) =>
            selected.includes(key),
          ).length;

          return (
            <fieldset
              key={group.id}
              className="flex min-w-0 flex-col gap-[4px] rounded-2xl border border-line bg-primary p-[12px]"
            >
              <legend className="sr-only">
                {t(`admins.permissions.groups.${group.id}`)}
              </legend>

              <div className="flex flex-wrap items-center justify-between gap-x-[8px]">
                <div className="min-w-0">
                  <p className="font-extrabold">
                    {t(`admins.permissions.groups.${group.id}`)}
                  </p>
                  <p className="text-xs text-mutedText" aria-live="polite">
                    {t("admins.permissions.selectedCount", {
                      selected: selectedCount,
                      total: group.keys.length,
                    })}
                  </p>
                </div>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => selectGroup(group.keys)}
                    className="min-h-[44px] px-[8px] text-sm font-semibold text-brandText underline-offset-2 hover:underline"
                  >
                    {t("admins.permissions.selectAll")}
                  </button>
                  <button
                    type="button"
                    onClick={() => clearGroup(group.keys)}
                    className="min-h-[44px] px-[8px] text-sm font-semibold text-brandText underline-offset-2 hover:underline"
                  >
                    {t("admins.permissions.clear")}
                  </button>
                </div>
              </div>

              {group.keys.map((key) => {
                const labels = getPermissionTranslationKeys(key);
                return (
                  <label
                    key={key}
                    className="flex min-h-[44px] cursor-pointer items-start gap-[10px] rounded-xl p-[8px] hover:bg-secondary"
                  >
                    <input
                      type="checkbox"
                      className="mt-[3px] h-[20px] w-[20px] shrink-0 accent-colorBrand"
                      checked={selected.includes(key)}
                      onChange={() => toggle(key)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-[6px]">
                        <span className="font-normal">{t(labels.name)}</span>
                        {isSensitivePermission(key) && (
                          <span className="inline-flex items-center rounded-full border border-line bg-secondary px-[8px] text-xs font-semibold text-textColor">
                            {t("admins.permissions.sensitive")}
                          </span>
                        )}
                      </span>
                      <span className="mt-[2px] block text-xs text-mutedText">
                        {t(labels.description)}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}

export default PermissionPicker;