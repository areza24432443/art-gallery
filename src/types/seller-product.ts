export type SellerProduct = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  stock: number;

  sellerId: number;
  categoryId: number;

  seller: {
    id: number;
    name: string;
    email?: string;
  };

  categoryRef: {
    id: number;
    name: string;

    department: {
      id: number;
      name: string;
      slug: string;
    };
  };
};