"use client";



import { useOrders } from "@/context/OrdersContext";
import { useProducts } from "@/context/ProductsContext";
import { useAuth } from "@/context/AuthContext";
import StatCard from "@/components/seller/StartCard";

 


export default function SellerDashboardPage() {
  const { orders } = useOrders();
  const { products } = useProducts();
  const { user } = useAuth();

  const totalOrders = orders.length;

  if (!user) {
  return (
    <main>
      <p>
        Please login first.
      </p>
    </main>
  );
}
if (user.role !== "seller") {
  return (
    <main>
      <p>
        You do not have access
        to the seller dashboard.
      </p>
    </main>
  );
}

  const totalSales = orders.reduce(
    (total, order) => total + order.total,
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const processingOrders = orders.filter(
    (order) => order.status === "Processing"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "Shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  return (
    <main className="flex">
     
      

      <section className="flex-1 p-10">
        
        <h1 className="text-4xl font-bold">
            
          Dashboard
        </h1>

        <p className="text-gray-600 mt-2">
          Overview of your store performance.
        </p>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
  <StatCard
    title="Products"
    value={products.length}
  />

  <StatCard
    title="Orders"
    value={totalOrders}
  />

  <StatCard
    title="Sales"
    value={`$${totalSales}`}
  />

  <StatCard
    title="Pending"
    value={pendingOrders}
  />

  <StatCard
    title="Processing"
    value={processingOrders}
  />

  <StatCard
    title="Shipped"
    value={shippedOrders}
  />

  <StatCard
    title="Delivered"
    value={deliveredOrders}
  />
</div>
      </section>
    </main>
  );
}