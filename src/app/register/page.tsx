"use client";

import { useState } from "react";
import Link from "next/link";

import Navbar from "@/components/Navbar";

import {
  isObject,
  isApiResponse,
} from "@/validations/api-response.guard";

function isMessageData(
  value: unknown
): value is { message: string } {
  return (
    isObject(value) &&
    typeof value.message === "string"
  );
}

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) return;

    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        "/api/auth/register",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data: unknown =
        await response.json();

      if (!isApiResponse(data, isMessageData)) {
        throw new Error("Invalid API response");
      }

     if (!data.success) {
  if (
    data.error.code === "TOO_MANY_REQUESTS"
  ) {
    const retryAfter = Number(
      response.headers.get("Retry-After")
    );

    throw new Error(
      Number.isSafeInteger(retryAfter) &&
      retryAfter > 0

        ? `Too many registration attempts. Please try again in ${retryAfter} seconds.`

        : "Too many registration attempts. Please try again later."
    );
  }

  throw new Error(data.error.message);
}

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      setMessage(
        "Registration request received. You can try signing in."
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Registration failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main>
      <Navbar />

      <section className="max-w-xl mx-auto px-6 py-16">

        <h1 className="text-4xl font-bold">
          Create Account
        </h1>

        <p className="text-gray-600 mt-3">
          Join the Artora community.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-5"
        >
          <div>
            <label
              htmlFor="name"
              className="block mb-2"
            >
              Full name
            </label>

            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className="border rounded-lg w-full px-4 py-3"
              required
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block mb-2"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="border rounded-lg w-full px-4 py-3"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block mb-2"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="border rounded-lg w-full px-4 py-3"
              required
            />

            <p className="text-sm text-gray-500 mt-2">
              Use 15–128 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block mb-2"
            >
              Confirm password
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              autoComplete="new-password"
              className="border rounded-lg w-full px-4 py-3"
              required
            />
          </div>

          {error && (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="text-green-600">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black text-white rounded-lg p-4 disabled:opacity-50"
          >
            {isLoading
              ? "Creating account..."
              : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already have an account?{" "}

          <Link
            href="/login"
            className="font-semibold underline"
          >
            Login
          </Link>
        </p>

      </section>
    </main>
  );
}