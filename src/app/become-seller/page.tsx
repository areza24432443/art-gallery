"use client";

import {
  useState,
} from "react";

import Navbar from "@/components/Navbar";

import { useAuth } from "@/context/AuthContext";
import { useSellerRequests } from "@/context/SellerRequestsContext";

export default function BecomeSellerPage() {
  const { user } = useAuth();

  const {
    addSellerRequest,
    requests,
  } = useSellerRequests();

  const [storeName, setStoreName] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [submitted, setSubmitted] =
    useState(false);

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

  if (user.role !== "customer") {
    return (
      <main>
        <Navbar />

        <section className="max-w-2xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold">
            Seller application is only
            available for customers.
          </h1>
        </section>
      </main>
    );
  }

  const existingRequest =
    requests.find(
      (request) =>
        request.email === user.email
    );

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (existingRequest) {
      return;
    }

    const newRequest = {
      id: Date.now(),

      name: user.name,

      email: user.email,

      storeName,

      description,

      status: "Pending" as const,

      createdAt:
        new Date().toISOString(),
    };

    addSellerRequest(
      newRequest
    );

    setSubmitted(true);

    setStoreName("");
    setDescription("");
  };

  return (
    <main>
      <Navbar />

      <section className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">
          Become a Seller
        </h1>

        <p className="text-gray-600 mt-3">
          Apply to sell your artwork
          on Artora.
        </p>

        <div className="border rounded-xl p-5 mt-8">
          <p>
            <strong>Name:</strong>{" "}
            {user.name}
          </p>

          <p className="mt-2">
            <strong>Email:</strong>{" "}
            {user.email}
          </p>
        </div>

        {existingRequest && (
          <div className="mt-6 border rounded-lg p-4">
            Application Status:{" "}
            <strong>
              {
                existingRequest.status
              }
            </strong>
          </div>
        )}

        {submitted && (
          <div className="mt-6 border rounded-lg p-4">
            Your application has been
            submitted.
          </div>
        )}

        {!existingRequest && (
          <form
            onSubmit={handleSubmit}
            className="mt-10 space-y-6"
          >
            <div>
              <label className="block mb-2">
                Store Name
              </label>

              <input
                value={storeName}
                onChange={(event) =>
                  setStoreName(
                    event.target.value
                  )
                }
                className="w-full border rounded-lg px-4 py-3"
                required
              />
            </div>

            <div>
              <label className="block mb-2">
                About Your Art
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                rows={5}
                className="w-full border rounded-lg px-4 py-3"
                required
              />
            </div>

            <button
              type="submit"
              className="bg-black text-white px-6 py-3 rounded-lg"
            >
              Submit Application
            </button>
          </form>
        )}
      </section>
    </main>
  );
}