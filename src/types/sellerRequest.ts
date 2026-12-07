export type SellerRequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected";

export type SellerRequest = {
  id: number;
  name: string;
  email: string;
  storeName: string;
  description: string;
  status: SellerRequestStatus;
  createdAt: string;
};