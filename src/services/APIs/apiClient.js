import { api_url } from "../../environment";
import { withTenantScope } from "../../utils/common/tenantScope";

const API_BASE_URL = api_url.replace(/\/+$/, "");

const apiClient = {
  post: async (endpoint, data = {}, options = {}) => {
    const requestUrl = `${API_BASE_URL}/${endpoint.replace(/^\/+/, "")}`;

    try {
      const requestData =
        options.scope === false ? data : withTenantScope(data);

      console.log("========== API REQUEST ==========");
      console.log("URL:", requestUrl);
      console.log("Payload:", requestData);

      const response = await fetch(requestUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const responseText = await response.text();

      let result = {};

      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch {
          result = { message: responseText };
        }
      }

      console.log("API STATUS:", response.status);
      console.log("API RESPONSE:", result);

      if (!response.ok) {
        throw new Error(
          result?.message || result?.title || `API Error: ${response.status}`,
        );
      }

      return result;
    } catch (error) {
      console.error("========== API ERROR ==========");
      console.error("Endpoint:", endpoint);
      console.error("Request URL:", requestUrl);
      console.error("Error:", error);

      if (error instanceof TypeError) {
        throw new Error(
          "Unable to connect to API server. Please check API URL, server status and CORS configuration.",
        );
      }

      throw error;
    }
  },
};

export default apiClient;
