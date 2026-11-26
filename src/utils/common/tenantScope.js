const AUTH_STORAGE_KEY = "technyk_auth_user";
const OUTLET_STORAGE_KEY = "technyk_selected_outlet";

const DEFAULT_TENANT_ID = "977BA7DE-31F1-41F7-9C4F-DD0561FD26CC";
const DEFAULT_CLIENT_ID = 1;

// Safely get data from localStorage
const getStorageData = (key) => {
  try {
    if (typeof localStorage === "undefined") return null;

    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);
    return null;
  }
};

// Get current Tenant, Client and Outlet details
export const getTenantScope = () => {
  const user = getStorageData(AUTH_STORAGE_KEY);
  const outlet = getStorageData(OUTLET_STORAGE_KEY);

  const scope = {
    TenantId: user?.tenantId ?? user?.TenantId ?? DEFAULT_TENANT_ID,

    ClientId: user?.clientId ?? user?.ClientId ?? DEFAULT_CLIENT_ID,

    OutletId: outlet?.outletId ?? outlet?.OutletId ?? outlet?.id ?? outlet?.Id,
  };

  // Do not send null or undefined values
  return Object.fromEntries(
    Object.entries(scope).filter(
      ([, value]) => value !== null && value !== undefined,
    ),
  );
};

// Add current scope to any API payload
export const withTenantScope = (data = {}) => ({
  ...getTenantScope(),
  ...data,
});

// Get individual IDs whenever required
export const getTenantId = () => getTenantScope().TenantId ?? null;
export const getClientId = () => getTenantScope().ClientId ?? null;
export const getOutletId = () => getTenantScope().OutletId ?? null;
