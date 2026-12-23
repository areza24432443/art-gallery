"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  isObject,
  isApiResponse,
} from "@/validations/api-response.guard";

type UserRole =
  | "customer"
  | "seller"
  | "admin";

type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

type ApiUser = {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
};

type LoginResult =
  | {
      success: true;
    }
  | {
      success: false;
      message: string;
    };

type AuthContextType = {
  user: User | null;
  isLoading: boolean;

 login: (
  email: string,
  password: string
) => Promise<LoginResult>;

 logout: () => Promise<boolean>;
};

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

function isApiUser(value: unknown): value is ApiUser {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    (
      value.role === "CUSTOMER" ||
      value.role === "SELLER" ||
      value.role === "ADMIN"
    )
  );
}

function toUser(user: ApiUser): User {
  const roles = {
    CUSTOMER: "customer",
    SELLER: "seller",
    ADMIN: "admin",
  } as const;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: roles[user.role],
  };
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch(
          "/api/auth/me",
          {
            cache: "no-store",
          }
        );

        const data: unknown =
          await response.json();

        if (
          response.ok &&
          isObject(data) &&
          isApiUser(data.user)
        ) {
          setUser(toUser(data.user));
        } else {
          setUser(null);
        }
      } catch {
        console.error("LOAD USER ERROR");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

 const login = async (
  email: string,
  password: string
): Promise<LoginResult> => {

  try {
    const response = await fetch(
      "/api/auth/login",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email,
          password,
        }),
      }
    );

    const data: unknown =
      await response.json();

    if (!isApiResponse(data, isApiUser)) {
      return {
        success: false,
        message: "Invalid server response",
      };
    }

    if (!data.success) {
      if (
        data.error.code === "TOO_MANY_REQUESTS"
      ) {
        const retryAfter = Number(
          response.headers.get("Retry-After")
        );

        return {
          success: false,

          message:
            Number.isSafeInteger(retryAfter) &&
            retryAfter > 0

              ? `Too many attempts. Please try again in ${retryAfter} seconds.`

              : "Too many attempts. Please try again later.",
        };
      }

      return {
        success: false,
        message: data.error.message,
      };
    }

    if (!response.ok) {
      return {
        success: false,
        message: "Login failed",
      };
    }

    setUser(toUser(data.data));

    return {
      success: true,
    };

  } catch {
    return {
      success: false,
      message: "Could not connect to the server",
    };
  }
};
 const logout = async (): Promise<boolean> => {
  try {
    const response = await fetch(
      "/api/auth/logout",
      {
        method: "POST",
      }
    );

    const data: unknown =
      await response.json();

    if (
      !response.ok ||
      !isApiResponse(
        data,
        (value): value is { message: string } =>
          isObject(value) &&
          typeof value.message === "string"
      ) ||
      !data.success
    ) {
      return false;
    }

    setUser(null);

    return true;

  } catch {
    console.error("LOGOUT ERROR");
    return false;
  }
};

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}