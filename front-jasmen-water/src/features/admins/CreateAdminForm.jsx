import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { FaRegEyeSlash } from "react-icons/fa6";

import RoleCards from "./RoleCards";
import PermissionPicker from "./PermissionPicker";
import { useCreateAdmin } from "./useAdmins";

const DEFAULT_LIMITED = [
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

const EMPTY_FORM = {
  userName: "",
  email: "",
  password: "",
  role: "admin",
  permissions: DEFAULT_LIMITED,
};

function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function CreateAdminForm({ permissionOptions, canChooseSuperadmin }) {
  const [t] = useTranslation();
  const { create, isCreating } = useCreateAdmin();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.userName.trim()) nextErrors.userName = t("admins.errors.name");
    if (!form.email.trim()) nextErrors.email = t("admins.errors.email");
    if (!form.password) nextErrors.password = t("admins.errors.password");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    create(
      {
        ...form,
        permissions: form.role === "superadmin" ? undefined : form.permissions,
      },
      { onSuccess: () => setForm(EMPTY_FORM) },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-[16px]"
    >
      <div className="flex flex-col gap-[8px]">
        <span className="text-sm font-semibold">{t("admins.role")}</span>
        <RoleCards
          value={form.role}
          onChange={(role) => updateField("role", role)}
          canChooseSuperadmin={canChooseSuperadmin}
        />
      </div>

      <div className="grid gap-[16px] md:grid-cols-2">
        <Field id="admin-name" label={t("admins.name")} error={errors.userName}>
          <input
            id="admin-name"
            className="form-input min-h-[44px]"
            value={form.userName}
            onChange={(event) => updateField("userName", event.target.value)}
            aria-invalid={Boolean(errors.userName)}
            aria-describedby={errors.userName ? "admin-name-error" : undefined}
            autoComplete="name"
          />
        </Field>

        <Field id="admin-email" label={t("admins.email")} error={errors.email}>
          <input
            id="admin-email"
            type="email"
            dir="ltr"
            className="form-input min-h-[44px] text-start"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "admin-email-error" : undefined}
            autoComplete="off"
          />
        </Field>

        <div className="md:col-span-2">
          <Field
            id="admin-password"
            label={t("admins.password")}
            error={errors.password}
          >
            <div className="relative" dir="ltr">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                className="form-input min-h-[44px] pe-[52px] text-start"
                value={form.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "admin-password-error" : undefined
                }
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={
                  showPassword
                    ? t("admins.hidePassword")
                    : t("admins.showPassword")
                }
                aria-pressed={showPassword}
                className="absolute end-[2px] top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 items-center justify-center rounded-xl text-xl text-mutedText hover:text-textColor"
              >
                {showPassword ? <FaRegEyeSlash /> : <MdOutlineRemoveRedEye />}
              </button>
            </div>
          </Field>
        </div>
      </div>

      {form.role === "admin" && (
        <PermissionPicker
          options={permissionOptions}
          selected={form.permissions}
          onChange={(permissions) => updateField("permissions", permissions)}
        />
      )}

      <button
        type="submit"
        disabled={isCreating}
        className="min-h-[48px] w-full rounded-xl border border-transparent bg-brand-gradient px-[20px] font-bold text-white shadow-glow transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none sm:w-auto sm:self-start"
      >
        {isCreating ? t("admins.creating") : t("admins.createAdmin")}
      </button>
    </form>
  );
}

export default CreateAdminForm;