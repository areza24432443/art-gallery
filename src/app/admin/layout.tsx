"use client";

import { useEffect } from "react";

import {
  useRouter,
} from "next/navigation";

import { useAuth } from "@/context/AuthContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    if (
      user.role !== "admin"
    ) {
      router.push("/");
    }
  }, [user, router]);

  if (
    !user ||
    user.role !== "admin"
  ) {
    return (
      <div className="p-10">
        Checking access...
      </div>
    );
  }

  return <>{children}</>;
}