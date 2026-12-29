import React, { useContext, createContext, useState } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(() => {
    try {
      const user = localStorage.getItem("user");
      const token = localStorage.getItem("token");
      return user && token ? { ...JSON.parse(user), token } : undefined;
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return undefined;
    }
  });

  const updateAuthUser = (user) => {
    if (!user) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setAuthUser(undefined);
      return;
    }
    const { token, ...safeUser } = user;
    localStorage.setItem("user", JSON.stringify(safeUser));
    if (token) localStorage.setItem("token", token);
    setAuthUser({ ...safeUser, token: token || localStorage.getItem("token") });
  };

  return <AuthContext.Provider value={[authUser, updateAuthUser]}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
