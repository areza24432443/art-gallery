"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

const SELLER_ID = 1;

export default function EditProductPage() {
  const params =
    useParams();

  const router =
    useRouter();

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
    const loadProduct =
      async () => {
        try {
          const response =
            await fetch(
              `/api/products/${productId}`
            );

          if (!response.ok) {
            throw new Error(
              "Product not found"
            );
          }

          const product =
            await response.json();

          if (
            product.seller.id !==
            SELLER_ID
          ) {
            setError(
              "You do not have permission to edit this product."
            );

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
          console.error(error);

          setError(
            "Could not load product."
          );
        } finally {
          setIsLoading(false);
        }
      };

    loadProduct();
  }, [productId]);

  const handleSubmit = async (
    event:
      React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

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

            body: JSON.stringify({
              name,

              price: Number(
                price
              ),

              category,

              stock: Number(
                stock
              ),

              image,

              description,

              sellerId:
                SELLER_ID,
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "Failed to update product"
        );
      }

      router.push(
        "/seller/products"
      );

      router.refresh();
    } catch (error) {
      console.error(error);

      setError(
        "Could not update product."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="p-10">
        Loading product...
      </section>
    );
  }

  if (error && !name) {
    return (
      <section className="p-10">
        <h1 className="text-3xl font-bold">
          {error}
        </h1>
      </section>
    );
  }

  return (
    <section className="p-10">
      <h1 className="text-4xl font-bold">
        Edit Product
      </h1>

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
          disabled={isSaving}
          className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {isSaving
            ? "Saving..."
            : "Save Changes"}
        </button>
      </form>
    </section>
  );
}