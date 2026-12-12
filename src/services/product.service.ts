import "server-only";

import { prisma } from "@/lib/prisma";

import type {
  ProductInput,
} from "@/validations/product.schema";

const sellerInclude = {
  seller: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} as const;

export async function getAllProducts() {
  return prisma.product.findMany({
    include: sellerInclude,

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

    include: sellerInclude,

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

    include: sellerInclude,
  });
}

export async function createProduct(
  sellerId: number,
  data: ProductInput
) {
  return prisma.product.create({
    data: {
      ...data,
      sellerId,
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
  });
}

export async function updateProduct(
  productId: number,
  sellerId: number,
  data: ProductInput
) {
  return prisma.product.update({
    where: {
      id: productId,
      sellerId,
    },

    data,

    include: sellerInclude,
  });
}

export async function deleteProduct(
  productId: number,
  sellerId: number
) {
  return prisma.product.delete({
    where: {
      id: productId,
      sellerId,
    },
  });
}