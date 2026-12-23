"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();

  const {
    login,
    isLoading: authLoading,
  } = useAuth();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading || authLoading) return;

    setIsLoading(true);
    setError("");

    try {
     const result = await login(
  email,
  password
);

if (!result.success) {
  setError(result.message);
  return;
}

      setPassword("");

      router.push("/");
      router.refresh();

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main>
      <Navbar />

      <section className="max-w-xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold">
          Login
        </h1>

        <p className="text-gray-600 mt-3">
          Sign in to your Artora account.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-5"
        >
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
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Your email"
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
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Your password"
              autoComplete="current-password"
              className="border rounded-lg w-full px-4 py-3"
              required
            />
          </div>

          {error && (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading || authLoading}
            className="w-full bg-black text-white rounded-lg p-4 disabled:opacity-50"
          >
            {isLoading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>
        <p className="mt-6 text-center text-gray-600">
  Don't have an account?{" "}

  <Link
    href="/register"
    className="font-semibold underline"
  >
    Create Account
  </Link>
</p>
      </section>
    </main>
  );
}