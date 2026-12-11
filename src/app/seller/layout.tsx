"use client";

import {
  useEffect,
} from "react";

import {
  useRouter,
} from "next/navigation";

import SellerSidebar from "@/components/seller/SellerSidebar";

import {
  useAuth,
} from "@/context/AuthContext";

export default function SellerLayout({
  children,
}: {
  children:
    React.ReactNode;
}) {
  const router =
    useRouter();

  const {
    user,
    isLoading,
  } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.push(
        "/login"
      );

      return;
    }

    if (
      user.role !==
      "seller"
    ) {
      router.push("/");
    }
  }, [
    user,
    isLoading,
    router,
  ]);

  if (isLoading) {
    return (
      <div className="p-10">
        Checking session...
      </div>
    );
  }

  if (
    !user ||
    user.role !==
      "seller"
  ) {
    return (
      <div className="p-10">
        Checking access...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <SellerSidebar />

      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}