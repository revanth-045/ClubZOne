/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import * as backend from "../services/clubzone";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    backend
      .checkAuth()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    try {
      setUser(await backend.login(email, password));
      return { success: true };
    } catch (error) {
      return { success: false, message: backend.readErrorMessage(error, "Login failed") };
    }
  };

  const signup = async (fullName, email, password, role = "user") => {
    try {
      setUser(await backend.signup(fullName, email, password, role));
      return { success: true };
    } catch (error) {
      return { success: false, message: backend.readErrorMessage(error, "Signup failed") };
    }
  };

  const logout = async () => {
    try {
      await backend.logout();
    } finally {
      setUser(null);
    }
    return { success: true };
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin" || user?.role === "superAdmin"
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
