import { prisma } from "@/lib/prisma";

export type CreateProductInput = {
  name: string;
  price: number;
  categoryId: number;
  image: string;
  description: string;
  stock: number;
};

export type UpdateProductInput = {
  name: string;
  price: number;
  categoryId: number;
  image: string;
  description: string;
  stock: number;
};

export async function getAllProducts() {
  return prisma.product.findMany({
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      categoryRef: {
        include: {
          department: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getSellerProducts(
  sellerId: number
) {
  return prisma.product.findMany({
    where: {
      sellerId,
    },

    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      categoryRef: {
        include: {
          department: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getProductById(
  productId: number
) {
  return prisma.product.findUnique({
    where: {
      id: productId,
    },

    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      categoryRef: {
        include: {
          department: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });
}

export async function findOwnedProduct(
  productId: number,
  sellerId: number
) {
  return prisma.product.findFirst({
    where: {
      id: productId,
      sellerId,
    },

    include: {
      categoryRef: {
        include: {
          department: true,
        },
      },
    },
  });
}

export async function createProduct(
  sellerId: number,
  input: CreateProductInput
) {
  return prisma.product.create({
    data: {
      sellerId,
      name: input.name,
      price: input.price,
      categoryId: input.categoryId,
      image: input.image,
      description: input.description,
      stock: input.stock,
    },

    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      categoryRef: {
        include: {
          department: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });
}

export async function updateProduct(
  productId: number,
  sellerId: number,
  input: UpdateProductInput
) {
  const existingProduct =
    await prisma.product.findFirst({
      where: {
        id: productId,
        sellerId,
      },
    });

  if (!existingProduct) {
    return null;
  }

  return prisma.product.update({
    where: {
      id: productId,
    },

    data: {
      name: input.name,
      price: input.price,
      categoryId: input.categoryId,
      image: input.image,
      description: input.description,
      stock: input.stock,
    },

    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      categoryRef: {
        include: {
          department: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });
}

export async function deleteProduct(
  productId: number,
  sellerId: number
) {
  const existingProduct =
    await prisma.product.findFirst({
      where: {
        id: productId,
        sellerId,
      },
    });

  if (!existingProduct) {
    return null;
  }

  return prisma.product.delete({
    where: {
      id: productId,
    },
  });
}