import { API_CONFIG } from "./apiConfig";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: UserProfile;
  status?: number;
}

// Helper to make API requests with automatic fallback support
async function apiRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
  const candidateUrls: string[] = [
    API_CONFIG.baseURL,
    ...(API_CONFIG.fallbackURLs || []).filter((u) => u !== API_CONFIG.baseURL),
  ];

  let lastError = "Request failed.";
  let lastStatus = 500;

  for (const base of candidateUrls) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const url = `${base}${endpoint}`;
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const contentType = response.headers.get("content-type") || "";
      let data: any = {};

      if (contentType.includes("application/json")) {
        data = await response.json().catch(() => ({}));
      } else {
        const text = await response.text().catch(() => "");
        // If server returned 404 HTML (e.g. Vercel old deployment missing new endpoints), try next candidate
        if (response.status === 404 && text.includes("Cannot")) {
          lastError = "API endpoint not found on server.";
          lastStatus = 404;
          continue;
        }
        data = { message: text };
      }

      if (!response.ok) {
        // If 404 on auth endpoint, try next candidate base URL
        if (response.status === 404 && endpoint.startsWith("/api/auth")) {
          lastError = data?.message || "Endpoint not found.";
          lastStatus = 404;
          continue;
        }

        return {
          success: false,
          message: data?.message || `Request failed with status ${response.status}`,
          status: response.status,
        };
      }

      // Successful connection! Remember the working base URL
      API_CONFIG.baseURL = base;
      return data;
    } catch (err: any) {
      clearTimeout(timeoutId);
      lastError = err.message || "Network error";
      // Try next candidate URL
      continue;
    }
  }

  return {
    success: false,
    message:
      lastStatus === 404
        ? "Backend server is not running or needs to be updated. Please ensure your local backend is running (cd backend && npm start) or deploy the updated code to Vercel."
        : `${lastError}. Please ensure your backend server is running.`,
    status: lastStatus,
  };
}

// 1. Sign Up API call
export async function registerUser(
  name: string,
  email: string,
  password: string,
  confirmPassword?: string,
  mobile?: string
): Promise<AuthResponse> {
  return apiRequest("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim(),
      password,
      confirmPassword,
      mobile: mobile ? mobile.trim() : "",
    }),
  });
}

// 2. Log In API call
export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim(),
      password,
    }),
  });
}

// 3. Get Me API call (verify token)
export async function fetchCurrentUser(token: string): Promise<AuthResponse> {
  return apiRequest("/api/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// 4. Update Profile API call
export async function updateUserProfile(
  token: string,
  data: { name?: string; mobile?: string }
): Promise<AuthResponse> {
  return apiRequest("/api/auth/profile", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
}
