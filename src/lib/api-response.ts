import type {
  ApiSuccess,
  ApiFailure,
  ApiErrorCode,
} from "@/types/api-response";

export function apiSuccess<T>(
  data: T
): ApiSuccess<T> {
  return {
    success: true,
    data,
  };
}

export function apiFailure(
  code: ApiErrorCode,
  message: string
): ApiFailure {
  return {
    success: false,
    error: {
      code,
      message,
    },
  };
}