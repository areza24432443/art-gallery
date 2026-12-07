"use client";

import { useSellerRequests } from "@/context/SellerRequestsContext";

export default function AdminSellersPage() {
  const {
    requests,
    updateSellerRequestStatus,
  } = useSellerRequests();

  return (
    <main className="p-10">
      <h1 className="text-4xl font-bold">
        Seller Applications
      </h1>

      <p className="text-gray-600 mt-2">
        Review seller applications.
      </p>

      <div className="mt-10 space-y-6">
        {requests.length === 0 && (
          <p className="text-gray-500">
            No seller applications.
          </p>
        )}

        {requests.map(
          (request) => (
            <div
              key={request.id}
              className="border rounded-xl p-6"
            >
              <div className="flex justify-between gap-6">
                <div>
                  <h2 className="text-xl font-bold">
                    {request.storeName}
                  </h2>

                  <p className="mt-2">
                    {request.name}
                  </p>

                  <p className="text-gray-500">
                    {request.email}
                  </p>

                  <p className="mt-4 text-gray-600">
                    {
                      request.description
                    }
                  </p>

                  <p className="mt-4">
                    Status:{" "}
                    <strong>
                      {request.status}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() =>
                      updateSellerRequestStatus(
                        request.id,
                        "Approved"
                      )
                    }
                    className="border px-4 py-2 rounded-lg"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() =>
                      updateSellerRequestStatus(
                        request.id,
                        "Rejected"
                      )
                    }
                    className="border px-4 py-2 rounded-lg text-red-600"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </main>
  );
}