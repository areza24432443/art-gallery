"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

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

type AuthContextType = {
  user: User | null;

  isLoading: boolean;

  login: (
    email: string
  ) => Promise<boolean>;

  logout: () => Promise<void>;
};

const AuthContext =
  createContext<
    AuthContextType | undefined
  >(undefined);

function normalizeRole(
  role: string
): UserRole {
  return role.toLowerCase()  as UserRole;
}

export function AuthProvider({
  children,
}: {
  children:
    React.ReactNode;
}) {
  const [
    user,
    setUser,
  ] = useState<User | null>(
    null
  );

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  useEffect(() => {
    const loadUser =
      async () => {
        try {
          const response =
            await fetch(
              "/api/auth/me",
              {
                cache:
                  "no-store",
              }
            );

          const data =
            await response.json();

          if (data.user) {
            setUser({
              id:
                data.user.id,

              name:
                data.user.name,

              email:
                data.user.email,

              role:
                normalizeRole(
                  data.user.role
                ),
            });
          } else {
            setUser(null);
          }
        } catch (error) {
          console.error(
            "LOAD USER ERROR:",
            error
          );

          setUser(null);
        } finally {
          setIsLoading(
            false
          );
        }
      };

    loadUser();
  }, []);

  const login = async (
    email: string
  ) => {
    try {
      const response =
        await fetch(
          "/api/auth/login",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                email,
              }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        return false;
      }

      setUser({
        id: data.id,
        name: data.name,
        email: data.email,

        role:
          normalizeRole(
            data.role
          ),
      });

      return true;
    } catch (error) {
      console.error(
        "LOGIN ERROR:",
        error
      );

      return false;
    }
  };

  const logout =
    async () => {
      await fetch(
        "/api/auth/logout",
        {
          method: "POST",
        }
      );

      setUser(null);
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
  const context =
    useContext(
      AuthContext
    );

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}