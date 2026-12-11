"use client";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

export default function AddProductPage() {
  const router =
    useRouter();

  const [name, setName] =
    useState("");

  const [price, setPrice] =
    useState("");

  const [
    category,
    setCategory,
  ] = useState("Painting");

  const [stock, setStock] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [image, setImage] =
    useState(
      "/products/painting-1.jpg"
    );

  const [isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [error, setError] =
    useState("");

  const handleSubmit = async (
    event:
      React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      const response =
        await fetch(
          "/api/products",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              name,
              price: Number(price),
              category,
              image,
              description,
              stock: Number(stock),

              // TEMPORARY
              // این عدد باید ID
              // Seller داخل Database باشد
             body: JSON.stringify({
  name,
  price: Number(price),
  category,
  image,
  description,
  stock: Number(stock),
}),
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "Failed to create product"
        );
      }

      const newProduct =
        await response.json();

      console.log(
        "PRODUCT CREATED:",
        newProduct
      );

      router.push(
        "/seller/products"
      );

      router.refresh();
    } catch (error) {
      console.error(error);

      setError(
        "Could not create product."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="p-10">
      <h1 className="text-4xl font-bold">
        Add Product
      </h1>

      <p className="text-gray-600 mt-2">
        Add a new artwork to
        your store.
      </p>

      {error && (
        <p className="text-red-600 mt-6">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mt-10 space-y-6"
      >
        <div>
          <label className="block mb-2">
            Product Name
          </label>

          <input
            value={name}
            onChange={(event) =>
              setName(
                event.target.value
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
            value={price}
            onChange={(event) =>
              setPrice(
                event.target.value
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
            onChange={(event) =>
              setCategory(
                event.target.value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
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
            value={stock}
            onChange={(event) =>
              setStock(
                event.target.value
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
            onChange={(event) =>
              setImage(
                event.target.value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
          />

          <p className="text-sm text-gray-500 mt-2">
            Example:
            /products/painting-1.jpg
          </p>
        </div>

        <div>
          <label className="block mb-2">
            Description
          </label>

          <textarea
            value={description}
            onChange={(event) =>
              setDescription(
                event.target.value
              )
            }
            rows={5}
            className="border w-full px-4 py-3 rounded-lg"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {isSubmitting
            ? "Adding..."
            : "Add Product"}
        </button>
      </form>
    </section>
  );
}