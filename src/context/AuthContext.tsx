"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export type UserRole =
  | "customer"
  | "seller"
  | "admin";

export type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

type AuthContextType = {
  user: User | null;

  loginAsCustomer: () => void;

  loginAsSeller: () => void;

  loginAsAdmin: () => void;

  loginApprovedSeller: (
    name: string,
    email: string
  ) => void;

  logout: () => void;
};

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [isLoaded, setIsLoaded] =
    useState(false);

  useEffect(() => {
    const savedUser =
      localStorage.getItem("user");

    if (savedUser) {
      setUser(
        JSON.parse(savedUser)
      );
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    if (user) {
      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );
    } else {
      localStorage.removeItem(
        "user"
      );
    }
  }, [user, isLoaded]);

  const loginAsCustomer = () => {
    setUser({
      id: 1,
      name: "Test Customer",
      email: "customer@test.com",
      role: "customer",
    });
  };

  const loginAsSeller = () => {
    setUser({
      id: 2,
      name: "Test Seller",
      email: "seller@test.com",
      role: "seller",
    });
  };

  const loginAsAdmin = () => {
    setUser({
      id: 3,
      name: "Test Admin",
      email: "admin@test.com",
      role: "admin",
    });
  };

  const loginApprovedSeller = (
    name: string,
    email: string
  ) => {
    setUser({
      id: Date.now(),
      name,
      email,
      role: "seller",
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loginAsCustomer,
        loginAsSeller,
        loginAsAdmin,
        loginApprovedSeller,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}