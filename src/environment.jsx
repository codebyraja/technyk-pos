export const base_path = "/";
export const image_path = "/src/";
export const api_url = import.meta.env.VITE_API_BASE_URL;

// Default Tenant & Client ID (ya .env se lein)
export const default_tenant_id =
  import.meta.env.VITE_TENANT_ID || "977BA7DE-31F1-41F7-9C4F-DD0561FD26CC";
export const default_client_id = Number(import.meta.env.VITE_CLIENT_ID) || 1;
