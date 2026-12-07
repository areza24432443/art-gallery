import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function CheckoutSuccessPage() {
  return (
    <main>
      <Navbar />

      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl font-bold">
          Order Placed Successfully
        </h1>

        <p className="text-gray-600 mt-4">
          Thank you for your order.
        </p>

        <Link
          href="/products"
          className="inline-block bg-black text-white px-6 py-3 rounded-lg mt-8"
        >
          Continue Shopping
        </Link>
      </section>
    </main>
  );
}