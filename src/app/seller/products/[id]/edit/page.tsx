"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";


import { useProducts } from "@/context/ProductsContext";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const { products, updateProduct } =
    useProducts();

  const productId = Number(params.id);

  const product = products.find(
    (item) => item.id === productId
  );

  const [name, setName] = useState(
    product?.name ?? ""
  );

  const [artist, setArtist] = useState(
    product?.artist ?? ""
  );

  const [price, setPrice] = useState(
    product ? String(product.price) : ""
  );

  const [category, setCategory] = useState(
    product?.category ?? "Painting"
  );

  const [stock, setStock] = useState(
    product ? String(product.stock) : ""
  );

  const [description, setDescription] =
    useState(
      product?.description ?? ""
    );

  if (!product) {
    return (
      <main className="flex">
        

        <section className="flex-1 p-10">
          <h1 className="text-3xl font-bold">
            Product not found
          </h1>

          <p className="mt-4">
            Product ID: {String(params.id)}
          </p>
        </section>
      </main>
    );
  }

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const updatedProduct = {
      ...product,
      name,
      artist,
      price: Number(price),
      category,
      stock: Number(stock),
      description,
    };

    console.log(
      "updatedProduct:",
      updatedProduct
    );

    updateProduct(updatedProduct);

    router.push("/seller/products");
  };

  return (
    <main className="flex">
     

      <section className="flex-1 p-10">
        <h1 className="text-4xl font-bold">
          Edit Product
        </h1>

        <p className="text-gray-600 mt-2">
          Update your artwork information.
        </p>

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mt-10 space-y-6"
        >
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
              required
            />
          </div>

          <div>
            <label className="block mb-2">
              Artist
            </label>

            <input
              type="text"
              value={artist}
              onChange={(event) =>
                setArtist(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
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
                setPrice(event.target.value)
              }
              className="w-full border rounded-lg px-4 py-3"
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
              required
            />
          </div>

          <div>
            <label className="block mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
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
            Save Changes
          </button>
        </form>
      </section>
    </main>
  );
}