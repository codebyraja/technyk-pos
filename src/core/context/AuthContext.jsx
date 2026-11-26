import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = "technyk_auth_user";

// Login response se user details normalize karega
const normalizeUser = (data) => {
  if (!data) return null;

  return {
    ...data,

    tenantId: data.tenantId ?? data.TenantId ?? data.tenantID ?? null,
    clientId: data.clientId ?? data.ClientId ?? null,
    userId: data.userId ?? data.UserId ?? data.id ?? data.Id ?? null,
    userName: data.userName ?? data.UserName ?? data.name ?? data.Name ?? "",
    email: data.email ?? data.Email ?? "",
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Existing saved user details restore karega
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(AUTH_STORAGE_KEY);
        
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        setUser(normalizeUser(parsedUser));
      }
    } catch (error) {
      console.error("Auth user restore failed:", error);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // Login successful hone par call karein
  const setAuthUser = useCallback((userData) => {
    const normalizedUser = normalizeUser(userData);

    if (!normalizedUser) {
      throw new Error("Invalid login user data");
    }

    setUser(normalizedUser);

    // Only user profile details store honge, access token nahi
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalizedUser));

    return normalizedUser;
  }, []);

  // User details update karne ke liye
  const updateAuthUser = useCallback((updatedData) => {
    setUser((previousUser) => {
      if (!previousUser) return previousUser;

      const updatedUser = normalizeUser({
        ...previousUser,
        ...updatedData,
      });

      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));

      return updatedUser;
    });
  }, []);

  // Logout hone par call karein
  const clearAuth = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      user,

      tenantId: user?.tenantId ?? null,
      clientId: user?.clientId ?? null,
      userId: user?.userId ?? null,

      userName: user?.userName ?? "",
      email: user?.email ?? "",

      isAuthenticated: Boolean(user),
      authLoading,

      setAuthUser,
      updateAuthUser,
      clearAuth,
    }),
    [user, authLoading, setAuthUser, updateAuthUser, clearAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Reusable Auth Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
};

export default AuthContext;
