import type { Metadata } from "next";

import "./globals.css";

import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/context/AuthContext";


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
  
    
      <WishlistProvider>
        <AuthProvider>
           {children}
        </AuthProvider>
      </WishlistProvider>
    
  
</CartProvider>
      </body>
    </html>
  );
}