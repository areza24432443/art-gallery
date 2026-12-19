export type ProductInput = {
  name: string;
  categoryId: number;
  image: string;
  description: string;
  price: number;
  stock: number;
};

type ValidationResult =
  | {
      success: true;
      data: ProductInput;
    }
  | {
      success: false;
      message: string;
    };

function parseText(
  value: unknown
): string {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function parseNumber(
  value: unknown
): number {
  if (
    typeof value === "number"
  ) {
    return value;
  }

  if (
    typeof value === "string" &&
    value.trim() !== ""
  ) {
    return Number(value);
  }

  return NaN;
}

export function validateProduct(
  body: unknown
): ValidationResult {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return {
      success: false,
      message:
        "Invalid product data",
    };
  }

  const input =
    body as Record<
      string,
      unknown
    >;

  const name =
    parseText(input.name);

  const categoryId =
    parseNumber(
      input.categoryId
    );

  const image =
    parseText(input.image);

  const description =
    parseText(
      input.description
    );

  const price =
    parseNumber(input.price);

  const stock =
    parseNumber(input.stock);

  if (
    !name ||
    !image ||
    !description
  ) {
    return {
      success: false,
      message:
        "All product fields are required",
    };
  }

  if (
    !Number.isInteger(
      categoryId
    ) ||
    categoryId <= 0
  ) {
    return {
      success: false,
      message:
        "A valid category is required",
    };
  }

  if (
    !Number.isFinite(
      price
    ) ||
    price <= 0
  ) {
    return {
      success: false,
      message:
        "Price must be greater than 0",
    };
  }

  if (
    !Number.isInteger(
      stock
    ) ||
    stock < 0 ||
    stock > 2147483647
  ) {
    return {
      success: false,
      message:
        "Invalid stock quantity",
    };
  }

  return {
    success: true,

    data: {
      name,
      categoryId,
      image,
      description,
      price,
      stock,
    },
  };
}