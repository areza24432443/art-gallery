"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import SellerSidebar from "@/components/seller/SellerSidebar";
import { useAuth } from "@/context/AuthContext";

export default function SellerLayout({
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

    if (user.role !== "seller") {
      router.push("/");
    }
  }, [user, router]);

  if (!user || user.role !== "seller") {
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