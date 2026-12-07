import type { Metadata } from "next";

import "./globals.css";

import { CartProvider } from "@/context/CartContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { OrdersProvider } from "@/context/OrdersContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/context/AuthContext";
import { SellerRequestsProvider } from "@/context/SellerRequestsContext";

export const metadata: Metadata = {
  title: "Art Marketplace",
  description: "Multi-vendor art marketplace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
       <CartProvider>
  <ProductsProvider>
    <OrdersProvider>
      <WishlistProvider>
        <AuthProvider>
           <SellerRequestsProvider>
            {children}
          </SellerRequestsProvider>
        </AuthProvider>
      </WishlistProvider>
    </OrdersProvider>
  </ProductsProvider>
</CartProvider>
      </body>
    </html>
  );
}