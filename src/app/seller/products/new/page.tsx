"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";
import {
  isApiResponse,
  isObject,
} from "@/validations/api-response.guard";

type Category = {
  id: number;
  name: string;
  slug: string;
};

type Department = {
  id: number;
  name: string;
  slug: string;
  categories: Category[];
};

export default function NewProductPage() {
  const router =
    useRouter();

  const [
    departments,
    setDepartments,
  ] = useState<
    Department[]
  >([]);

  const [
    departmentId,
    setDepartmentId,
  ] = useState("");

  const [
    categoryId,
    setCategoryId,
  ] = useState("");

  const [name, setName] =
    useState("");

  const [price, setPrice] =
    useState("");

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
    const loadDepartments =
      async () => {
        try {
          const response =
            await fetch(
              "/api/departments",
              {
                cache:
                  "no-store",
              }
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Failed to load departments"
            );
          }

          setDepartments(
            data
          );
        } catch (error) {
          console.error(
            "LOAD DEPARTMENTS ERROR:",
            error
          );

          setError(
            error instanceof Error
              ? error.message
              : "Could not load departments."
          );
        } finally {
          setIsLoading(
            false
          );
        }
      };

    loadDepartments();
  }, []);

  const selectedDepartment =
    useMemo(
      () =>
        departments.find(
          (department) =>
            department.id ===
            Number(
              departmentId
            )
        ),
      [
        departments,
        departmentId,
      ]
    );

  const categories =
    selectedDepartment
      ?.categories ?? [];

  const handleDepartmentChange = (
    value: string
  ) => {
    setDepartmentId(
      value
    );

    // وقتی Department عوض شد
    // Category قبلی پاک شود
    setCategoryId("");
  };

  const handleSubmit =
    async (
      event:
        React.FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      setError("");

      if (!departmentId) {
        setError(
          "Please select a department."
        );

        return;
      }

      if (!categoryId) {
        setError(
          "Please select a category."
        );

        return;
      }

      setIsSaving(true);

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

              body:
                JSON.stringify({
                  name,

                  price:
                    Number(
                      price
                    ),

                  categoryId:
                    Number(
                      categoryId
                    ),

                  image,

                  description,

                  stock:
                    Number(
                      stock
                    ),
                }),
            }
          );

      const result: unknown =
  await response.json().catch(() => null);

if (
  !isApiResponse(
    result,
    (value): value is { id: number } =>
      isObject(value) &&
      typeof value.id === "number"
  )
) {
  throw new Error("Invalid API response");
}

if (!result.success) {
  throw new Error(result.error.message);
}

if (!response.ok) {
  throw new Error("Failed to create product");
}
        router.push(
          "/seller/products"
        );

        router.refresh();
      } catch (error) {
        console.error(
          "CREATE PRODUCT ERROR:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Could not create product."
        );
      } finally {
        setIsSaving(false);
      }
    };

  if (isLoading) {
    return (
      <section className="p-10">
        Loading...
      </section>
    );
  }

  return (
    <section className="p-10">

      <h1 className="text-4xl font-bold">
        Add Product
      </h1>

      <p className="text-gray-600 mt-2">
        Add a new product to
        your store.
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
                event.target.value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            required
          />
        </div>

        <div>
          <label className="block mb-2">
            Department
          </label>

          <select
            value={
              departmentId
            }
            onChange={(
              event
            ) =>
              handleDepartmentChange(
                event.target.value
              )
            }
            className="border w-full px-4 py-3 rounded-lg"
            required
          >
            <option value="">
              Select Department
            </option>

            {departments.map(
              (
                department
              ) => (
                <option
                  key={
                    department.id
                  }
                  value={
                    department.id
                  }
                >
                  {
                    department.name
                  }
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label className="block mb-2">
            Category
          </label>

          <select
            value={
              categoryId
            }
            onChange={(
              event
            ) =>
              setCategoryId(
                event.target.value
              )
            }
            disabled={
              !departmentId
            }
            className="border w-full px-4 py-3 rounded-lg disabled:bg-gray-100"
            required
          >
            <option value="">
              {departmentId
                ? "Select Category"
                : "Select Department First"}
            </option>

            {categories.map(
              (category) => (
                <option
                  key={
                    category.id
                  }
                  value={
                    category.id
                  }
                >
                  {
                    category.name
                  }
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label className="block mb-2">
            Price
          </label>

          <input
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(
              event
            ) =>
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
            onChange={(
              event
            ) =>
              setImage(
                event.target.value
              )
            }
            placeholder="/products/product.jpg"
            className="border w-full px-4 py-3 rounded-lg"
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
                event.target.value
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
            disabled={
              isSaving
            }
            className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : "Add Product"}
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