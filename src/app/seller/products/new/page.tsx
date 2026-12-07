"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";


import { useProducts } from "@/context/ProductsContext";

export default function AddProductPage() {
  const router = useRouter();

  const { addProduct } = useProducts();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] =
    useState("Painting");

  const [stock, setStock] = useState("");

  const [description, setDescription] =
    useState("");

  const [artist, setArtist] = useState("");

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const newProduct = {
      id: Date.now(),

      name,

      price: Number(price),

      category,

      artist,

      image: "/products/painting-1.jpg",

      description,

      stock: Number(stock),
    };

    addProduct(newProduct);

    router.push("/seller/products");
  };

  return (
    <main className="flex">
      

      <section className="flex-1 p-10">
        <h1 className="text-4xl font-bold">
          Add Product
        </h1>

        <p className="text-gray-600 mt-2">
          Add a new artwork to your store.
        </p>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mt-10 space-y-6"
        >
          {/* PRODUCT NAME */}

          <div>
            <label className="block mb-2">
              Product Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
              placeholder="Abstract Ocean"
              required
            />
          </div>

          {/* ARTIST */}

          <div>
            <label className="block mb-2">
              Artist Name
            </label>

            <input
              type="text"
              value={artist}
              onChange={(event) =>
                setArtist(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
              placeholder="Emma Wilson"
              required
            />
          </div>

          {/* PRICE */}

          <div>
            <label className="block mb-2">
              Price
            </label>

            <input
              type="number"
              value={price}
              onChange={(event) =>
                setPrice(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
              placeholder="320"
              required
            />
          </div>

          {/* CATEGORY */}

          <div>
            <label className="block mb-2">
              Category
            </label>

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
            >
              <option value="Painting">
                Painting
              </option>

              <option value="Sculpture">
                Sculpture
              </option>

              <option value="Handmade">
                Handmade
              </option>
            </select>
          </div>

          {/* STOCK */}

          <div>
            <label className="block mb-2">
              Stock
            </label>

            <input
              type="number"
              value={stock}
              onChange={(event) =>
                setStock(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
              placeholder="1"
              required
            />
          </div>

          {/* DESCRIPTION */}

          <div>
            <label className="block mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
              rows={5}
              placeholder="Describe your artwork..."
              required
            />
          </div>

          <button
            type="submit"
            className="bg-black text-white px-6 py-3 rounded-lg"
          >
            Add Product
          </button>
        </form>
      </section>
    </main>
  );
}