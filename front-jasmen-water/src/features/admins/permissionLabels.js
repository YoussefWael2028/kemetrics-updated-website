export const PERMISSION_GROUPS = [
  {
    id: "users",
    keys: ["users:read", "users:write", "users:delete"],
  },
  {
    id: "buildings",
    keys: ["buildings:read", "buildings:write", "buildings:delete"],
  },
  {
    id: "consumption",
    keys: ["consumption:read", "consumption:write"],
  },
  {
    id: "billing",
    keys: ["billing:write"],
  },
  {
    id: "settings",
    keys: ["settings:read", "settings:write"],
  },
  {
    id: "dashboard",
    keys: ["dashboard:read"],
  },
  {
    id: "administration",
    keys: ["admins:manage", "engine:token"],
  },
];

const PERMISSION_ITEM_IDS = {
  "users:read": "usersRead",
  "users:write": "usersWrite",
  "users:delete": "usersDelete",
  "buildings:read": "buildingsRead",
  "buildings:write": "buildingsWrite",
  "buildings:delete": "buildingsDelete",
  "consumption:read": "consumptionRead",
  "consumption:write": "consumptionWrite",
  "billing:write": "billingWrite",
  "settings:read": "settingsRead",
  "settings:write": "settingsWrite",
  "dashboard:read": "dashboardRead",
  "admins:manage": "adminsManage",
  "engine:token": "engineToken",
};

const SENSITIVE_PERMISSIONS = new Set([
  "users:delete",
  "buildings:delete",
  "admins:manage",
  "engine:token",
]);

export function getPermissionTranslationKeys(permission) {
  const itemId = PERMISSION_ITEM_IDS[permission];
  const base = itemId
    ? `admins.permissions.items.${itemId}`
    : "admins.permissions.unknown";
  return { name: `${base}.name`, description: `${base}.description` };
}

export function isSensitivePermission(permission) {
  return SENSITIVE_PERMISSIONS.has(permission);
}

export function groupPermissions(availableKeys) {
  const known = new Set(PERMISSION_GROUPS.flatMap((group) => group.keys));
  const groups = PERMISSION_GROUPS.map((group) => ({
    id: group.id,
    keys: group.keys.filter((key) => availableKeys.includes(key)),
  })).filter((group) => group.keys.length);

  const others = availableKeys.filter((key) => !known.has(key));
  if (others.length) groups.push({ id: "other", keys: others });

  return groups;
}