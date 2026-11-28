/**
 * CropDoc - Authentication Context (AuthContext.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * This file manages the user's global login session, JWT authentication token, and profile data.
 * By using React's Context API (`createContext` + `useContext`), any screen in the app
 * can easily check if the user is logged in, access their name/email, or trigger login/logout
 * without passing props down multiple levels (prop drilling).
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Offline Persistence: We save the JWT token in `AsyncStorage` so users stay logged in when closing the app.
 * 2. Auto-Login on Launch: The `useEffect` hook automatically restores the saved token when the app starts.
 * 3. Security: We only store public user info and the JWT token locally—passwords are NEVER stored on the device.
 * 4. User-Scoped Data Isolation: When a user logs in, we notify `storageService` to isolate their scan history.
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  UserProfile,
  registerUser,
  loginUser,
  fetchCurrentUser,
  updateUserProfile,
} from "../services/authService";
import { setActiveUserStorage } from "../services/storageService";

export interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  signup: (
    name: string,
    email: string,
    password: string,
    confirmPassword?: string,
    mobile?: string
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (
    name: string,
    mobile?: string
  ) => Promise<{ success: boolean; message?: string }>;
}

// Storage keys for device local storage
const TOKEN_STORAGE_KEY = "@cropdoc_auth_token";
const USER_STORAGE_KEY = "@cropdoc_auth_user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // STEP 1: Restore saved login session on app launch (Auto-Login)
  useEffect(() => {
    async function loadSavedSession() {
      try {
        const savedToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
        const savedUserStr = await AsyncStorage.getItem(USER_STORAGE_KEY);

        if (savedToken && savedUserStr) {
          const parsedUser: UserProfile = JSON.parse(savedUserStr);
          setToken(savedToken);
          setUser(parsedUser);
          setActiveUserStorage(parsedUser.id, savedToken);

          // Validate token in background with backend
          fetchCurrentUser(savedToken)
            .then((res) => {
              if (res.success && res.user) {
                setUser(res.user);
                AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
              } else if (res.status === 401) {
                // Token expired or invalid, clear session
                handleSessionExpired();
              }
            })
            .catch(() => {
              // Network error: maintain cached session for offline support
            });
        }
      } catch (error) {
        console.error("Error restoring session:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadSavedSession();
  }, []);

  // Clear session if JWT token expires
  const handleSessionExpired = async () => {
    setToken(null);
    setUser(null);
    setActiveUserStorage(null, null);
    await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
  };

  // STEP 2: Handle User Login
  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await loginUser(email, password);

      if (response.success && response.token && response.user) {
        setToken(response.token);
        setUser(response.user);
        setActiveUserStorage(response.user.id, response.token);

        // Securely persist token and user profile (never password!)
        await AsyncStorage.multiSet([
          [TOKEN_STORAGE_KEY, response.token],
          [USER_STORAGE_KEY, JSON.stringify(response.user)],
        ]);

        return { success: true };
      }

      return {
        success: false,
        message: response.message || "Invalid email or password.",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "An unexpected error occurred during login.",
      };
    }
  };

  // 2. Sign Up
  const signup = async (
    name: string,
    email: string,
    password: string,
    confirmPassword?: string,
    mobile?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await registerUser(name, email, password, confirmPassword, mobile);

      if (response.success && response.token && response.user) {
        setToken(response.token);
        setUser(response.user);
        setActiveUserStorage(response.user.id, response.token);

        await AsyncStorage.multiSet([
          [TOKEN_STORAGE_KEY, response.token],
          [USER_STORAGE_KEY, JSON.stringify(response.user)],
        ]);

        return { success: true };
      }

      return {
        success: false,
        message: response.message || "Registration failed. Please try again.",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "An unexpected error occurred during signup.",
      };
    }
  };

  // 3. Log Out
  const logout = async (): Promise<void> => {
    setToken(null);
    setUser(null);
    setActiveUserStorage(null, null);
    await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
  };

  // 4. Update Profile
  const updateProfile = async (
    name: string,
    mobile?: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (!token) {
      return { success: false, message: "Not authenticated" };
    }

    try {
      const response = await updateUserProfile(token, { name, mobile });

      if (response.success && response.user) {
        setUser(response.user);
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
        return { success: true };
      }

      return {
        success: false,
        message: response.message || "Failed to update profile.",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "An unexpected error occurred.",
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
