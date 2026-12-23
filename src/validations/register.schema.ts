export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type ValidationResult =
  | {
      success: true;
      data: RegisterInput;
    }
  | {
      success: false;
      message: string;
    };

export function validateRegister(
  body: unknown
): ValidationResult {

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return {
      success: false,
      message: "Invalid registration data",
    };
  }

  const input = body as Record<string, unknown>;

  const name =
    typeof input.name === "string"
      ? input.name.trim()
      : "";

  const email =
    typeof input.email === "string"
      ? input.email.trim().toLowerCase()
      : "";

  const password =
    typeof input.password === "string"
      ? input.password
      : "";

  if (name.length < 2 || name.length > 100) {
    return {
      success: false,
      message: "Name must be 2 to 100 characters",
    };
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return {
      success: false,
      message: "Invalid email address",
    };
  }

  const passwordLength = Array.from(password).length;

  if (passwordLength < 15 || passwordLength > 128) {
    return {
      success: false,
      message: "Password must be 15 to 128 characters",
    };
  }

  return {
    success: true,
    data: {
      name,
      email,
      password,
    },
  };
}