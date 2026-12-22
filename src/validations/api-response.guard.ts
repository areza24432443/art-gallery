import type {
  ApiResponse,
  ApiErrorCode,
} from "@/types/api-response";
import {
  API_ERROR_CODES,
} from "@/types/api-response";

export function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function isApiErrorCode(
  value: unknown
): value is ApiErrorCode {

  return API_ERROR_CODES.some(
    (code) => code === value
  );
}

export function isApiResponse<T>(
  value: unknown,
  isData: (value: unknown) => value is T
): value is ApiResponse<T> {

  if (!isObject(value)) {
    return false;
  }

  if (value.success === true) {
    return isData(value.data);
  }

  if (value.success === false) {
    return (
      isObject(value.error) &&
      isApiErrorCode(value.error.code) &&
      typeof value.error.message === "string"
    );
  }

  return false;
}
export function isMessageData(
  value: unknown
): value is { message: string } {
  return (
    isObject(value) &&
    typeof value.message === "string"
  );
}