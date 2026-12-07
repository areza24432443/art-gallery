import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function SellerSidebar() {
  const { user } = useAuth();

  if (!user || user.role !== "seller") {
    return null;
  }

  return (
    <aside className="w-64 min-h-screen border-r p-6">
      <h2 className="text-2xl font-bold mb-8">
        Seller Panel
      </h2>

      <nav className="flex flex-col gap-4">
        <Link href="/seller">
          Dashboard
        </Link>

        <Link href="/seller/products">
          Products
        </Link>

        <Link href="/seller/products/new">
          Add Product
        </Link>

        <Link href="/seller/orders">
          Orders
        </Link>
         <Link href="/">
          home
        </Link>
      </nav>
    </aside>
  );
}