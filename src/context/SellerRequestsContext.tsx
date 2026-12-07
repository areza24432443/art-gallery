"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type {
  SellerRequest,
  SellerRequestStatus,
} from "@/types/sellerRequest";

type SellerRequestsContextType = {
  requests: SellerRequest[];

  addSellerRequest: (
    request: SellerRequest
  ) => void;

  updateSellerRequestStatus: (
    id: number,
    status: SellerRequestStatus
  ) => void;
};

const SellerRequestsContext =
  createContext<
    SellerRequestsContextType | undefined
  >(undefined);

export function SellerRequestsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [requests, setRequests] =
    useState<SellerRequest[]>([]);

  const [isLoaded, setIsLoaded] =
    useState(false);

  useEffect(() => {
    const savedRequests =
      localStorage.getItem(
        "sellerRequests"
      );

    if (savedRequests) {
      setRequests(
        JSON.parse(savedRequests)
      );
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "sellerRequests",
        JSON.stringify(requests)
      );
    }
  }, [requests, isLoaded]);

  const addSellerRequest = (
    request: SellerRequest
  ) => {
    setRequests(
      (currentRequests) => [
        ...currentRequests,
        request,
      ]
    );
  };

  const updateSellerRequestStatus = (
    id: number,
    status: SellerRequestStatus
  ) => {
    setRequests(
      (currentRequests) =>
        currentRequests.map(
          (request) =>
            request.id === id
              ? {
                  ...request,
                  status,
                }
              : request
        )
    );
  };

  return (
    <SellerRequestsContext.Provider
      value={{
        requests,
        addSellerRequest,
        updateSellerRequestStatus,
      }}
    >
      {children}
    </SellerRequestsContext.Provider>
  );
}

export function useSellerRequests() {
  const context = useContext(
    SellerRequestsContext
  );

  if (!context) {
    throw new Error(
      "useSellerRequests must be used inside SellerRequestsProvider"
    );
  }

  return context;
}