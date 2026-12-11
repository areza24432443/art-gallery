"use client";

import {
  useEffect,
  useState,
} from "react";

import Navbar from "@/components/Navbar";

import {
  useAuth,
} from "@/context/AuthContext";

type SellerRequest = {
  id: number;
  storeName: string;
  description: string;

  status:
    | "PENDING"
    | "APPROVED"
    | "REJECTED";

  createdAt: string;
};

export default function BecomeSellerPage() {
  const {
    user,
    isLoading: authLoading,
  } = useAuth();

  const [
    requests,
    setRequests,
  ] = useState<
    SellerRequest[]
  >([]);

  const [
    storeName,
    setStoreName,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setIsLoading(false);
      return;
    }

    const loadRequests =
      async () => {
        try {
          const response =
            await fetch(
              "/api/seller-requests",
              {
                cache: "no-store",
              }
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Failed to load application"
            );
          }

          setRequests(data);
        } catch (error) {
          console.error(
            "LOAD REQUEST ERROR:",
            error
          );

          setError(
            error instanceof Error
              ? error.message
              : "Could not load application."
          );
        } finally {
          setIsLoading(false);
        }
      };

    loadRequests();
  }, [
    user,
    authLoading,
  ]);

  const activeRequest =
    requests.find(
      (request) =>
        request.status ===
          "PENDING" ||
        request.status ===
          "APPROVED"
    );

  const handleSubmit =
    async (
      event:
        React.FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      setIsSubmitting(true);
      setError("");

      try {
        const response =
          await fetch(
            "/api/seller-requests",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  storeName,
                  description,
                }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to submit application"
          );
        }

        setRequests(
          (current) => [
            data,
            ...current,
          ]
        );

        setStoreName("");
        setDescription("");
      } catch (error) {
        console.error(
          "SELLER REQUEST ERROR:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Could not submit application."
        );
      } finally {
        setIsSubmitting(false);
      }
    };

  if (
    authLoading ||
    isLoading
  ) {
    return (
      <main>
        <Navbar />

        <section className="p-10">
          Loading...
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <Navbar />

        <section className="max-w-2xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold">
            Please login first.
          </h1>
        </section>
      </main>
    );
  }

  if (
    user.role !==
    "customer"
  ) {
    return (
      <main>
        <Navbar />

        <section className="max-w-2xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold">
            Seller application is
            available only for
            customers.
          </h1>
        </section>
      </main>
    );
  }

  return (
    <main>
      <Navbar />

      <section className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Become a Seller
        </h1>

        <p className="text-gray-600 mt-3">
          Apply to sell your
          artwork on Artora.
        </p>

        <div className="border rounded-xl p-5 mt-8">
          <p>
            <strong>
              Name:
            </strong>{" "}
            {user.name}
          </p>

          <p className="mt-2">
            <strong>
              Email:
            </strong>{" "}
            {user.email}
          </p>
        </div>

        {activeRequest && (
          <div className="border rounded-xl p-5 mt-6">
            <p>
              Application Status:
            </p>

            <p className="font-bold mt-2">
              {
                activeRequest.status
              }
            </p>

            <p className="mt-3">
              Store:{" "}
              {
                activeRequest.storeName
              }
            </p>
          </div>
        )}

        {error && (
          <p className="text-red-600 mt-6">
            {error}
          </p>
        )}

        {!activeRequest && (
          <form
            onSubmit={
              handleSubmit
            }
            className="mt-10 space-y-6"
          >
            <div>
              <label className="block mb-2">
                Store Name
              </label>

              <input
                value={
                  storeName
                }
                onChange={(
                  event
                ) =>
                  setStoreName(
                    event.target
                      .value
                  )
                }
                className="border rounded-lg w-full px-4 py-3"
                required
              />
            </div>

            <div>
              <label className="block mb-2">
                About Your Art
              </label>

              <textarea
                value={
                  description
                }
                onChange={(
                  event
                ) =>
                  setDescription(
                    event.target
                      .value
                  )
                }
                rows={5}
                className="border rounded-lg w-full px-4 py-3"
                required
              />
            </div>

            <button
              type="submit"
              disabled={
                isSubmitting
              }
              className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
            >
              {isSubmitting
                ? "Submitting..."
                : "Submit Application"}
            </button>
          </form>
        )}

        {requests.some(
          (request) =>
            request.status ===
            "REJECTED"
        ) &&
          !activeRequest && (
            <p className="text-gray-500 mt-6">
              Your previous
              application was
              rejected. You may
              submit a new one.
            </p>
          )}
      </section>
    </main>
  );
}