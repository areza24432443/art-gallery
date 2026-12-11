"use client";

import {
  useEffect,
  useState,
} from "react";

type SellerRequest = {
  id: number;

  storeName: string;

  description: string;

  status:
    | "PENDING"
    | "APPROVED"
    | "REJECTED";

  createdAt: string;

  user: {
    id: number;
    name: string;
    email: string;

    role:
      | "CUSTOMER"
      | "SELLER"
      | "ADMIN";
  };
};

export default function AdminSellersPage() {
  const [
    requests,
    setRequests,
  ] = useState<
    SellerRequest[]
  >([]);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    const loadRequests =
      async () => {
        try {
          const response =
            await fetch(
              "/api/seller-requests",
              {
                cache:
                  "no-store",
              }
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Failed to load applications"
            );
          }

          setRequests(data);
        } catch (error) {
          console.error(
            "LOAD SELLER REQUESTS ERROR:",
            error
          );

          setError(
            error instanceof Error
              ? error.message
              : "Could not load applications."
          );
        } finally {
          setIsLoading(
            false
          );
        }
      };

    loadRequests();
  }, []);

  const handleStatus =
    async (
      id: number,
      status:
        | "APPROVED"
        | "REJECTED"
    ) => {
      try {
        const response =
          await fetch(
            `/api/seller-requests/${id}`,
            {
              method:
                "PATCH",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  status,
                }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to update application"
          );
        }

        setRequests(
          (current) =>
            current.map(
              (request) =>
                request.id ===
                id
                  ? {
                      ...request,

                      status,

                      user: {
                        ...request.user,

                        role:
                          status ===
                          "APPROVED"
                            ? "SELLER"
                            : request
                                .user
                                .role,
                      },
                    }
                  : request
            )
        );
      } catch (error) {
        console.error(
          "REVIEW ERROR:",
          error
        );

        alert(
          error instanceof Error
            ? error.message
            : "Could not update application."
        );
      }
    };

  if (isLoading) {
    return (
      <section className="p-10">
        Loading seller
        applications...
      </section>
    );
  }

  return (
    <section className="p-10">
      <h1 className="text-4xl font-bold">
        Seller Applications
      </h1>

      <p className="text-gray-600 mt-2">
        Review applications from
        customers who want to
        become sellers.
      </p>

      {error && (
        <p className="text-red-600 mt-6">
          {error}
        </p>
      )}

      <div className="mt-10 space-y-6">
        {requests.length ===
        0 ? (
          <p className="text-gray-500">
            No seller
            applications.
          </p>
        ) : (
          requests.map(
            (request) => (
              <div
                key={
                  request.id
                }
                className="border rounded-xl p-6"
              >
                <div className="flex flex-col md:flex-row md:justify-between gap-8">
                  <div>
                    <p className="text-sm text-gray-500">
                      Application #
                      {
                        request.id
                      }
                    </p>

                    <h2 className="text-2xl font-bold mt-2">
                      {
                        request.storeName
                      }
                    </h2>

                    <p className="mt-4">
                      <strong>
                        Applicant:
                      </strong>{" "}
                      {
                        request
                          .user
                          .name
                      }
                    </p>

                    <p className="mt-2">
                      <strong>
                        Email:
                      </strong>{" "}
                      {
                        request
                          .user
                          .email
                      }
                    </p>

                    <p className="mt-2">
                      <strong>
                        Current Role:
                      </strong>{" "}
                      {
                        request
                          .user
                          .role
                      }
                    </p>

                    <p className="text-gray-600 mt-5">
                      {
                        request.description
                      }
                    </p>

                    <p className="mt-5">
                      Status:{" "}
                      <strong>
                        {
                          request.status
                        }
                      </strong>
                    </p>

                    <p className="text-sm text-gray-500 mt-2">
                      {new Date(
                        request.createdAt
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  {request.status ===
                    "PENDING" && (
                    <div className="flex md:flex-col gap-3">
                      <button
                        onClick={() =>
                          handleStatus(
                            request.id,
                            "APPROVED"
                          )
                        }
                        className="border px-5 py-2 rounded-lg"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          handleStatus(
                            request.id,
                            "REJECTED"
                          )
                        }
                        className="border px-5 py-2 rounded-lg text-red-600"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          )
        )}
      </div>
    </section>
  );
}