"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  useAuth,
} from "@/context/AuthContext";

type ProductData = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock: number;

  seller: {
    id: number;
    name: string;
  };
};

export default function EditProductPage() {
  const params =
    useParams();

  const router =
    useRouter();

  const {
    user,
    isLoading: authLoading,
  } = useAuth();

  const productId =
    Number(params.id);

  const [name, setName] =
    useState("");

  const [price, setPrice] =
    useState("");

  const [
    category,
    setCategory,
  ] = useState("");

  const [stock, setStock] =
    useState("");

  const [image, setImage] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    isSaving,
    setIsSaving,
  ] = useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setError(
        "Please login first."
      );

      setIsLoading(false);

      return;
    }

    const loadProduct =
      async () => {
        try {
          setIsLoading(true);
          setError("");

          const response =
            await fetch(
              `/api/products/${productId}`,
              {
                cache: "no-store",
              }
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Failed to load product"
            );
          }

          const product =
            data as ProductData;

          // فقط برای UX
          // امنیت اصلی داخل API است
          if (
            product.seller.id !==
            user.id
          ) {
            setError(
              "You do not have permission to edit this product."
            );

            setIsLoading(false);

            return;
          }

          setName(
            product.name
          );

          setPrice(
            String(
              product.price
            )
          );

          setCategory(
            product.category
          );

          setStock(
            String(
              product.stock
            )
          );

          setImage(
            product.image
          );

          setDescription(
            product.description
          );
        } catch (error) {
          console.error(
            "LOAD PRODUCT ERROR:",
            error
          );

          setError(
            error instanceof Error
              ? error.message
              : "Could not load product."
          );
        } finally {
          setIsLoading(false);
        }
      };

    loadProduct();
  }, [
    user,
    authLoading,
    productId,
  ]);

  const handleSubmit =
    async (
      event:
        React.FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      if (!user) {
        setError(
          "Please login first."
        );

        return;
      }

      setIsSaving(true);
      setError("");

      try {
        const response =
          await fetch(
            `/api/products/${productId}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  name,

                  price:
                    Number(
                      price
                    ),

                  category,

                  stock:
                    Number(
                      stock
                    ),

                  image,

                  description,
                }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to update product"
          );
        }

        router.push(
          "/seller/products"
        );

        router.refresh();
      } catch (error) {
        console.error(
          "UPDATE PRODUCT ERROR:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Could not update product."
        );
      } finally {
        setIsSaving(false);
      }
    };

  if (
    authLoading ||
    isLoading
  ) {
    return (
      <section className="p-10">
        <p>
          Loading product...
        </p>
      </section>
    );
  }

  if (error && !name) {
    return (
      <section className="p-10">
        <h1 className="text-3xl font-bold">
          {error}
        </h1>

        <button
          onClick={() =>
            router.push(
              "/seller/products"
            )
          }
          className="border px-4 py-2 rounded-lg mt-6"
        >
          Back to Products
        </button>
      </section>
    );
  }

  return (
    <section className="p-10">
      <h1 className="text-4xl font-bold">
        Edit Product
      </h1>

      <p className="text-gray-600 mt-2">
        Update your product
        information.
      </p>

      {error && (
        <p className="text-red-600 mt-6">
          {error}
        </p>
      )}

      <form
        onSubmit={
          handleSubmit
        }
        className="max-w-2xl mt-10 space-y-6"
      >
        <div>
          <label className="block mb-2">
            Product Name
          </label>

          <input
            value={name}
            onChange={(
              event
            ) =>
              setName(
                event.target
                  .value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            required
          />
        </div>

        <div>
          <label className="block mb-2">
            Price
          </label>

          <input
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(
              event
            ) =>
              setPrice(
                event.target
                  .value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            required
          />
        </div>

        <div>
          <label className="block mb-2">
            Category
          </label>

          <select
            value={category}
            onChange={(
              event
            ) =>
              setCategory(
                event.target
                  .value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            required
          >
            <option value="Painting">
              Painting
            </option>

            <option value="Sculpture">
              Sculpture
            </option>

            <option value="Calligraphy">
              Calligraphy
            </option>

            <option value="Handmade">
              Handmade
            </option>
          </select>
        </div>

        <div>
          <label className="block mb-2">
            Stock
          </label>

          <input
            type="number"
            min="0"
            value={stock}
            onChange={(
              event
            ) =>
              setStock(
                event.target
                  .value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            required
          />
        </div>

        <div>
          <label className="block mb-2">
            Image Path
          </label>

          <input
            value={image}
            onChange={(
              event
            ) =>
              setImage(
                event.target
                  .value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            placeholder="/products/painting-1.jpg"
            required
          />
        </div>

        <div>
          <label className="block mb-2">
            Description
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
            className="border w-full px-4 py-3 rounded-lg"
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() =>
              router.push(
                "/seller/products"
              )
            }
            className="border px-6 py-3 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}