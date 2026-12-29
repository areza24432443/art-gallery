import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function AdminPage() {
  return (
    <main>
      <Navbar />

      <section className="p-10">
        <h1 className="text-4xl font-bold">
          Admin Dashboard
        </h1>

        <p className="mt-3 text-gray-600">
          Manage sellers and products.
        </p>

        <Link
          href="/admin/sellers"
          className="inline-block mt-8 border px-5 py-3 rounded-lg"
        >
          Manage Seller Applications
        </Link>
      </section>
    </main>
  );
}