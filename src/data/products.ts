import { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: 1,
    name: "Abstract Ocean",
    price: 320,
    category: "Painting",
    artist: "Emma Wilson",
    image: "/products/painting-1.jpg",
    description:
      "A handmade stone sculpture representing a modern interpretation of the human form.",
    stock: 2,
  },
  {
    id: 2,
    name: "Golden Sunset",
    price: 450,
    category: "Painting",
    artist: "Liam Carter",
    image: "/products/painting-2.jpg",
     description:
      "A contemporary sculpture designed for modern and minimal interior spaces.",
    stock: 1,
  },
  {
    id: 3,
    name: "Stone Woman",
    price: 780,
    category: "Sculpture",
    artist: "Daniel Lee",
    image: "/products/sculpture-1.jpg",
     description:
      "A contemporary sculpture designed for modern and minimal interior spaces.",
    stock: 1,
  },
  {
    id: 4,
    name: "Modern Face",
    price: 620,
    category: "Sculpture",
    artist: "Sophia Martin",
    image: "/products/sculpture-2.jpg",
     description:
      "A contemporary sculpture designed for modern and minimal interior spaces.",
    stock: 1,
  },
  {
  id: 5,
  name: "Red Mountains",
  price: 540,
  category: "Painting",
  artist: "Noah Brown",
  image: "/products/painting-3.jpg",
   description:
      "A contemporary sculpture designed for modern and minimal interior spaces.",
    stock: 1,
}
];