import { describe, it, expect } from "vitest";
import { API_ERROR_CODES } from "@/types/api-response";
import {
  apiSuccess,
  apiFailure,
} from "@/lib/api-response";

import {
  isApiResponse,
  isMessageData,
} from "@/validations/api-response.guard";

function isNumber(
  value: unknown
): value is number {
  return typeof value === "number";
}

describe("API Response", () => {

  it("accepts a successful API response", () => {
    const response = apiSuccess(100);

    expect(
      isApiResponse(response, isNumber)
    ).toBe(true);
  });

  it("accepts a failed API response", () => {
    const response = apiFailure(
      "NOT_FOUND",
      "Product not found"
    );

    expect(
      isApiResponse(response, isNumber)
    ).toBe(true);
  });

  it("rejects null response", () => {
    expect(
      isApiResponse(null, isNumber)
    ).toBe(false);
  });

  it("rejects array response", () => {
    expect(
      isApiResponse([], isNumber)
    ).toBe(false);
  });

  it("rejects missing success field", () => {
    expect(
      isApiResponse({ data: 100 }, isNumber)
    ).toBe(false);
  });

  it("rejects invalid success type", () => {
    expect(
      isApiResponse(
        { success: "true", data: 100 },
        isNumber
      )
    ).toBe(false);
  });

  it("rejects invalid data type", () => {
    expect(
      isApiResponse(
        { success: true, data: "100" },
        isNumber
      )
    ).toBe(false);
  });

  it("rejects missing data", () => {
    expect(
      isApiResponse(
        { success: true },
        isNumber
      )
    ).toBe(false);
  });
  it.each(API_ERROR_CODES)(
  "accepts API error code %s",
  (code) => {
    const response = apiFailure(
      code,
      "Test error"
    );

    expect(
      isApiResponse(response, isNumber)
    ).toBe(true);
  }
);
it("rejects unknown error code", () => {
  expect(
    isApiResponse(
      {
        success: false,
        error: {
          code: "UNKNOWN_ERROR",
          message: "Test error",
        },
      },
      isNumber
    )
  ).toBe(false);
});

it("rejects missing error object", () => {
  expect(
    isApiResponse(
      { success: false },
      isNumber
    )
  ).toBe(false);
});

it("rejects null error object", () => {
  expect(
    isApiResponse(
      { success: false, error: null },
      isNumber
    )
  ).toBe(false);
});

it("rejects invalid error message", () => {
  expect(
    isApiResponse(
      {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: 404,
        },
      },
      isNumber
    )
  ).toBe(false);
});

it("rejects missing error message", () => {
  expect(
    isApiResponse(
      {
        success: false,
        error: {
          code: "NOT_FOUND",
        },
      },
      isNumber
    )
  ).toBe(false);
});
describe("Message Data Guard", () => {

  it("accepts a valid message", () => {
    expect(
      isMessageData({
        message: "Product deleted successfully",
      })
    ).toBe(true);
  });

  it("rejects a numeric message", () => {
    expect(
      isMessageData({
        message: 404,
      })
    ).toBe(false);
  });

  it("rejects missing message", () => {
    expect(
      isMessageData({})
    ).toBe(false);
  });

  it("rejects null input", () => {
    expect(
      isMessageData(null)
    ).toBe(false);
  });

  it("rejects array input", () => {
    expect(
      isMessageData([])
    ).toBe(false);
  });

});
});