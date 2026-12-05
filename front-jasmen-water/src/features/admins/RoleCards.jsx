import { useId } from "react";
import { useTranslation } from "react-i18next";
import { FaCheck, FaUserCog, FaUserShield } from "react-icons/fa";

const ROLES = [
  { value: "superadmin", icon: FaUserShield },
  { value: "admin", icon: FaUserCog },
];

function RoleCards({ value, onChange, canChooseSuperadmin }) {
  const [t] = useTranslation();
  const groupName = useId();

  return (
    <div
      role="radiogroup"
      aria-label={t("admins.rolesTitle")}
      className="grid gap-[12px] sm:grid-cols-2"
    >
      {ROLES.map(({ value: role, icon: Icon }) => {
        const disabled = role === "superadmin" && !canChooseSuperadmin;
        const selected = value === role;

        return (
          <label
            key={role}
            className={`relative flex min-h-[44px] items-start gap-[12px] rounded-2xl border-2 p-[16px] text-start transition-colors focus-within:ring-2 focus-within:ring-colorBrand/50 ${
              selected
                ? "border-colorBrand bg-colorBrand/10"
                : "border-line bg-primary"
            } ${disabled ? "opacity-75" : "cursor-pointer hover:border-colorBrand"}`}
          >
            <input
              type="radio"
              name={groupName}
              value={role}
              checked={selected}
              disabled={disabled}
              onChange={() => onChange(role)}
              className="sr-only"
            />
            <span
              className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-xl ${
                selected
                  ? "bg-brand-gradient text-white"
                  : "bg-secondary text-brandText"
              }`}
            >
              <Icon aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold">
                {t(`admins.roles.${role}.name`)}
              </span>
              <span className="mt-[4px] block text-sm text-mutedText">
                {t(`admins.roles.${role}.description`)}
              </span>
              {disabled && (
                <span className="mt-[6px] block text-xs font-semibold text-mutedText">
                  {t("admins.superadminOnly")}
                </span>
              )}
            </span>
            {selected && (
              <span
                aria-hidden="true"
                className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-colorBrand text-xs text-white"
              >
                <FaCheck />
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

export default RoleCards;