import type { AccountTierId } from "@/lib/pricing";
import { fetchWithTimeout } from "./fetchWithTimeout";

const API_URL = import.meta.env.VITE_WORDPRESS_API_URL || "http://bayline-supply.local/wp-json";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  name: string;
  companyName: string;
  accountNumber: string;
  tier: AccountTierId;
  requestedTier?: "shop" | "fleet";
  approvalStatus: "pending" | "approved" | "rejected";
  discountPercent: number;
  phone: string;
  taxId: string;
  netTerms: string;
  creditLimitCents: number;
  roles: string[];
  createdAt?: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  companyName: string;
  phone?: string;
  taxId?: string;
  accountType: "shop" | "fleet";
}

export interface ProfileUpdatePayload {
  name: string;
  companyName: string;
  phone: string;
  taxId: string;
}

async function authRequest<T>(
  endpoint: string,
  options: {
    method?: "GET" | "POST" | "PUT";
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // WHY credentials: 'include' is required here:
  // The browser blocks cookies on cross-origin requests by default.
  // Our session is an HttpOnly cookie set by WordPress (bayline_session +
  // the native WordPress auth cookie). Without 'include', the browser never
  // sends them back, so every request looks anonymous to the server and
  // fetchCurrentUser() always returns 401 — login state is lost on refresh.
  // 'include' tells the browser: "send all matching cookies for this origin,
  // even though it is a different domain from the React app."
  // The server must respond with Access-Control-Allow-Credentials: true
  // and a specific (non-wildcard) Access-Control-Allow-Origin for this to work.
  let response: Response;
  try {
    response = await fetchWithTimeout(`${API_URL}/bayline/v1/auth${endpoint}`, 6000, {
      method: options.method || "GET",
      headers,
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    throw new Error(
      "Unable to reach the Bayline authentication service. Please check your connection and try again.",
      { cause: err }
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || `Authentication request failed (${response.status}).`);
  }

  return data as T;
}

export function loginUser(identifier: string, password: string): Promise<AuthResponse> {
  return authRequest<AuthResponse>("/login", {
    method: "POST",
    body: { identifier, password },
  });
}

export function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  return authRequest<AuthResponse>("/register", {
    method: "POST",
    body: payload,
  });
}

export function demoLoginUser(tier: "shop" | "fleet"): Promise<AuthResponse> {
  return authRequest<AuthResponse>("/demo-login", {
    method: "POST",
    body: { tier },
  });
}

export function fetchCurrentUser(): Promise<{ user: AuthUser }> {
  return authRequest<{ user: AuthUser }>("/me", {
    method: "GET",
  });
}

export function updateUserProfile(
  payload: ProfileUpdatePayload
): Promise<{ user: AuthUser }> {
  return authRequest<{ user: AuthUser }>("/profile", {
    method: "POST",
    body: payload,
  });
}

export function logoutUser(): Promise<{ success: boolean }> {
  return authRequest<{ success: boolean }>("/logout", {
    method: "POST",
  });
}
