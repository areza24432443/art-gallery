"use client";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import Navbar from "@/components/Navbar";

import {
  useAuth,
} from "@/context/AuthContext";

export default function LoginPage() {
  const router =
    useRouter();

  const {
    login,
  } = useAuth();

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");

  const [
    isLoading,
    setIsLoading,
  ] = useState(false);

  const handleSubmit = async (
    event:
      React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setIsLoading(true);
    setError("");

    const success =
      await login(email);

    if (!success) {
      setError(
        "User not found."
      );

      setIsLoading(false);

      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <main>
      <Navbar />

      <section className="max-w-xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold">
          Login
        </h1>

        <p className="text-gray-600 mt-3">
          Enter the email of a
          test account.
        </p>

        <form
          onSubmit={
            handleSubmit
          }
          className="mt-10 space-y-5"
        >
          <div>
            <label className="block mb-2">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(
                event
              ) =>
                setEmail(
                  event.target
                    .value
                )
              }
              placeholder="seller@test.com"
              className="border rounded-lg w-full px-4 py-3"
              required
            />
          </div>

          {error && (
            <p className="text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={
              isLoading
            }
            className="w-full bg-black text-white rounded-lg p-4 disabled:opacity-50"
          >
            {isLoading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        <div className="border-t mt-10 pt-6 text-sm text-gray-500 space-y-2">
          <p>
            Test Customer:
            customer@test.com
          </p>

          <p>
            Seller 1:
            seller@test.com
          </p>

          <p>
            Seller 2:
            seller2@test.com
          </p>

          <p>
            Admin:
            admin@test.com
          </p>
        </div>
      </section>
    </main>
  );
}