"use client";

import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function AdminPage() {
  const { user } = useAuth();

  if (
    !user ||
    user.role !== "admin"
  ) {
    return (
      <main>
        <Navbar />

        <section className="p-10">
          <h1 className="text-3xl font-bold">
            Access Denied
          </h1>
        </section>
      </main>
    );
  }

  return (
    <main>
      <Navbar />
   <Link
  href="/admin/sellers"
  className="inline-block mt-8 border px-5 py-3 rounded-lg"
>
  Manage Seller Applications
</Link>
      <section className="p-10">
        <h1 className="text-4xl font-bold">
          Admin Dashboard
        </h1>

        <p className="mt-3 text-gray-600">
          Manage marketplace users,
          sellers and products.
        </p>
      </section>
    </main>
  );
}