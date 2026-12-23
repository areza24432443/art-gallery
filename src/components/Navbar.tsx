"use client";

import Link from "next/link";

import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { cartItems } = useCart();

  const { wishlistItems } =
    useWishlist();

  const {
    user,
    logout,
  } = useAuth();

  const cartCount =
    cartItems.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );

  return (
    <nav className="border-b bg-white">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* LOGO */}

        <Link
          href="/"
          className="text-2xl font-bold"
        >
          Artora
        </Link>

        {/* NAVIGATION */}

        <div className="flex items-center gap-6">

          <Link href="/">
            Home
          </Link>

          <Link href="/products">
            Shop
          </Link>

          {/* CUSTOMER */}

          {(!user ||
            user.role === "customer") && (
            <>
              <Link href="/wishlist">
                Wishlist (
                {wishlistItems.length})
              </Link>

              <Link href="/cart">
                Cart ({cartCount})
              </Link>
              <Link href="/become-seller">
    Become a Seller
  </Link>
            </>
          )}

          {/* SELLER */}

          {user?.role === "seller" && (
            <Link href="/seller">
              Seller Dashboard
            </Link>
          )}

          {/* ADMIN */}

          {user?.role === "admin" && (
            <Link href="/admin">
              Admin
            </Link>
          )}

          {/* LOGIN / LOGOUT */}

          {user ? (
            <div className="flex gap-4 items-center">
              <span className="font-medium">
                {user.name}
              </span>

       <button
  onClick={async () => {
    const success = await logout();

    if (!success) {
      window.alert(
        "Could not log out. Please try again."
      );

      return;
    }

    window.location.replace("/");
  }}
  className="border px-3 py-1 rounded-lg"
>
  Logout
</button>
            </div>
          ) : (
            <Link href="/login">
              Login
            </Link>
          )}

        </div>
      </div>
    </nav>
  );
}