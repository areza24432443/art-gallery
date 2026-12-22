"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  useAuth,
} from "@/context/AuthContext";

import {
  isApiResponse,
} from "@/validations/api-response.guard";

import {
  isSellerProduct,
} from "@/validations/seller-product.guard";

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

    const loadData =
      async () => {
        try {
          setIsLoading(true);

          const [
            departmentsResponse,
            productResponse,
          ] = await Promise.all([
            fetch(
              "/api/departments",
              {
                cache:
                  "no-store",
              }
            ),

            fetch(
              `/api/products/${productId}`,
              {
                cache:
                  "no-store",
              }
            ),
          ]);

          const departmentsData =
            await departmentsResponse.json();

         const productData: unknown =
  await productResponse.json().catch(() => null);

          if (
            !departmentsResponse.ok
          ) {
            throw new Error(
              departmentsData.message ||
                "Failed to load departments"
            );
          }

          if (
  !isApiResponse(
    productData,
    isSellerProduct
  )
) {
  throw new Error("Invalid API response");
}

if (!productData.success) {
  throw new Error(productData.error.message);
}

if (!productResponse.ok) {
  throw new Error("Failed to load product");
}

const product = productData.data;

          if (
            product.seller.id !==
            user.id
          ) {
            throw new Error(
              "You do not have permission to edit this product."
            );
          }

          setDepartments(
            departmentsData
          );

          setName(
            product.name
          );

          setPrice(
            String(
              product.price
            )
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

          setDepartmentId(
            String(
              product.categoryRef
                .department.id
            )
          );

          setCategoryId(
            String(
              product.categoryRef.id
            )
          );
        } catch (error) {
          console.error(
            "LOAD EDIT PRODUCT ERROR:",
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

    loadData();
  }, [
    user,
    authLoading,
    productId,
  ]);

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

    setCategoryId("");
  };

  const handleSubmit =
    async (
      event:
        React.FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      setError("");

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
    isSellerProduct
  )
) {
  throw new Error("Invalid API response");
}

if (!result.success) {
  throw new Error(result.error.message);
}

if (!response.ok) {
  throw new Error("Failed to update product");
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
        Loading product...
      </section>
    );
  }

  if (error && !name) {
    return (
      <section className="p-10">

        <h1 className="text-2xl font-bold text-red-600">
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
              Select Category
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