import type { AuthType, CredentialsInput, CustomDataSourceInput } from "../types";

export type ValidationErrors<T extends string> = Partial<Record<T, string>>;

export type LoginField = "email" | "password";
export type CustomSourceField =
  | "name"
  | "apiEndpoint"
  | "authType"
  | "apiKey"
  | "clientId"
  | "clientSecret"
  | "username"
  | "password";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAdminLogin(email: string, password: string): ValidationErrors<LoginField> {
  const errors: ValidationErrors<LoginField> = {};

  if (!email.trim()) {
    errors.email = "Admin email is required.";
  } else if (!emailPattern.test(email)) {
    errors.email = "Enter a valid admin email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

export function validateCredentials(
  authType: AuthType,
  credentials: CredentialsInput
): ValidationErrors<CustomSourceField> {
  const errors: ValidationErrors<CustomSourceField> = {};

  if (authType === "apiKey" && !credentials.apiKey?.trim()) {
    errors.apiKey = "API key is required.";
  }

  if (authType === "oauth2") {
    if (!credentials.clientId?.trim()) {
      errors.clientId = "Client ID is required.";
    }
    if (!credentials.clientSecret?.trim()) {
      errors.clientSecret = "Client secret is required.";
    }
  }

  if (authType === "basic") {
    if (!credentials.username?.trim()) {
      errors.username = "Username is required.";
    }
    if (!credentials.password) {
      errors.password = "Password is required.";
    }
  }

  return errors;
}

export function validateCustomDataSource(
  input: CustomDataSourceInput
): ValidationErrors<CustomSourceField> {
  const errors: ValidationErrors<CustomSourceField> = {};

  if (!input.name.trim()) {
    errors.name = "Source name is required.";
  }

  try {
    const url = new URL(input.apiEndpoint);
    if (url.protocol !== "https:") {
      errors.apiEndpoint = "Use an HTTPS API endpoint.";
    }
  } catch {
    errors.apiEndpoint = "Enter a valid HTTPS API endpoint.";
  }

  return {
    ...errors,
    ...validateCredentials(input.authType, input.credentials)
  };
}

export function hasErrors<T extends string>(errors: ValidationErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
