import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import type { AccountTierId } from "@/lib/pricing";
import { ACCOUNT_TIERS } from "@/lib/pricing";
import {
  loginUser,
  registerUser,
  demoLoginUser,
  fetchCurrentUser,
  updateUserProfile,
  logoutUser,
} from "@/services/authApi";
import type {
  AuthUser,
  RegisterPayload,
  ProfileUpdatePayload,
} from "@/services/authApi";

interface AccountContextType {
  account: AccountTierId;
  setAccount: (tier: AccountTierId) => void;
  tierMeta: typeof ACCOUNT_TIERS[AccountTierId];
  accountName: string;
  accountLabel: string;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  loginAsDemo: (tier: "shop" | "fleet") => Promise<AuthUser>;
  logout: () => void;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<AuthUser>;
  refreshSession: () => Promise<AuthUser | null>;
}

const TIER_STORAGE_KEY = "bayline_account_tier";

const AccountContext = createContext<AccountContextType | undefined>(undefined);

function getInitialAccount(): AccountTierId {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const stored = window.sessionStorage.getItem(TIER_STORAGE_KEY);
      if (stored === "shop" || stored === "fleet" || stored === "guest") {
        return stored;
      }
    }
  } catch {
    // SessionStorage may be restricted or disabled
  }
  return "guest";
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [account, setAccountState] = useState<AccountTierId>(getInitialAccount);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const persistSession = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);

    try {
      if (typeof window !== "undefined" && window.localStorage) {
        // Remove credentials left by the previous JWT-based implementation.
        window.localStorage.removeItem("bayline_auth_token");
        window.localStorage.removeItem("bayline_auth_user");
      }
    } catch {
      // safe fallback
    }

    if (nextUser) {
      setAccountState(nextUser.tier);
    }
  }, []);

  // The HttpOnly cookie is sent automatically. It cannot be read by React.
  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser()
      .then(({ user: freshUser }) => {
        if (!cancelled) {
          persistSession(freshUser);
        }
      })
      .catch(() => {
        if (cancelled) return;
        persistSession(null);
        setAccountState("guest");
      })
      .finally(() => {
        if (!cancelled) {
          setIsAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [persistSession]);

  const setAccount = (tier: AccountTierId) => {
    setAccountState(tier);
    try {
      if (typeof window !== "undefined" && window.sessionStorage) {
        window.sessionStorage.setItem(TIER_STORAGE_KEY, tier);
      }
    } catch {
      // safe fallback
    }
  };

  const login = async (identifier: string, password: string): Promise<AuthUser> => {
    const res = await loginUser(identifier, password);
    persistSession(res.user);
    return res.user;
  };

  const register = async (payload: RegisterPayload): Promise<AuthUser> => {
    const res = await registerUser(payload);
    persistSession(res.user);
    return res.user;
  };

  const loginAsDemo = async (tier: "shop" | "fleet"): Promise<AuthUser> => {
    const res = await demoLoginUser(tier);
    persistSession(res.user);
    return res.user;
  };

  const logout = () => {
    persistSession(null);
    setAccount("guest");
    void logoutUser();
  };

  const updateProfile = async (payload: ProfileUpdatePayload): Promise<AuthUser> => {
    if (!user) {
      throw new Error("You must be signed in to update your profile.");
    }
    const res = await updateUserProfile(payload);
    persistSession(res.user);
    return res.user;
  };

  const refreshSession = async (): Promise<AuthUser | null> => {
    try {
      const res = await fetchCurrentUser();
      persistSession(res.user);
      return res.user;
    } catch {
      persistSession(null);
      setAccountState("guest");
      return null;
    }
  };

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.sessionStorage) {
        window.sessionStorage.setItem(TIER_STORAGE_KEY, account);
      }
    } catch {
      // safe fallback
    }
  }, [account]);

  const tierMeta = ACCOUNT_TIERS[account];
  const accountName = user?.companyName || tierMeta.name;
  const accountLabel = tierMeta.shortLabel;

  return (
    <AccountContext.Provider
      value={{
        account,
        setAccount,
        tierMeta,
        accountName,
        accountLabel,
        user,
        isAuthenticated: Boolean(user),
        isAuthLoading,
        login,
        register,
        loginAsDemo,
        logout,
        updateProfile,
        refreshSession,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount(): AccountContextType {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error("useAccount must be used within an AccountProvider");
  }
  return context;
}
