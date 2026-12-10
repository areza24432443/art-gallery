"use client";

import { useRouter } from "next/navigation";

import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();

  const {
    loginAsCustomer,
    loginAsSeller,
    loginAsAdmin,
  } = useAuth();

  const handleCustomerLogin = () => {
    loginAsCustomer();

    router.push("/");
  };

  const handleSellerLogin = () => {
    loginAsSeller();

    router.push("/seller");
  };

  const handleAdminLogin = () => {
    loginAsAdmin();

    router.push("/admin");
  };

  return (
    <main>
      <Navbar />

      <section className="max-w-xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold">
          Login
        </h1>

        <p className="text-gray-600 mt-3">
          Choose a test account.
        </p>

        <div className="mt-10 space-y-4">
          <button
            onClick={handleCustomerLogin}
            className="w-full border rounded-lg p-4 hover:bg-gray-50"
          >
            Login as Customer
          </button>

          <button
            onClick={handleSellerLogin}
            className="w-full border rounded-lg p-4 hover:bg-gray-50"
          >
            Login as Seller
          </button>

          <button
            onClick={handleAdminLogin}
            className="w-full border rounded-lg p-4 hover:bg-gray-50"
          >
            Login as Admin
          </button>
        </div>
      </section>
    </main>
  );
}