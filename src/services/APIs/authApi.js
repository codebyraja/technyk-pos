/*
  Login Service
  Current Mode: DEMO
  Future Mode: API

  API ready hone par DEMO_MODE = false karna hai
  aur actual API endpoint configure karna hai.
*/

import apiClient from "../../../../core/api/apiClient";

const DEMO_MODE = true;

const LOGIN_ENDPOINT = "Auth/Login";

export const login = async (credentials) => {
  try {
    if (DEMO_MODE) {
      // Demo response - no hardcoded tenant/client/outlet IDs
      await new Promise((resolve) => setTimeout(resolve, 600));

      return {
        success: true,
        message: "Login successful",
        data: {
          userId: null,
          tenantId: null,
          clientId: null,
          userName: credentials.username,
          email: null,
          terminalId: credentials.terminalId,
          shift: credentials.shift,
          isDemo: true,
        },
      };
    }

    // Actual API integration
    const response = await apiClient.post(
      LOGIN_ENDPOINT,
      {
        UserName: credentials.username,
        Password: credentials.password,
        TerminalId: credentials.terminalId,
        Shift: credentials.shift,
      },
      { scope: false },
    );

    return response;
  } catch (error) {
    console.error("Login Service Error:", error);
    throw error;
  }
};
