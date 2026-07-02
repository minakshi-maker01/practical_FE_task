import { describe, expect, it } from "vitest";
import { getBackoffDelayMs } from "./backoff";
import { validateAdminLogin, validateCustomDataSource } from "./validation";

describe("validation", () => {
  it("requires a valid admin email and strong password", () => {
    expect(validateAdminLogin("", "short")).toEqual({
      email: "Admin email is required.",
      password: "Password must be at least 8 characters."
    });

    expect(validateAdminLogin("admin@company.com", "very-safe-password")).toEqual({});
  });

  it("validates custom source endpoint and credentials by auth type", () => {
    expect(
      validateCustomDataSource({
        name: "Partner CRM",
        category: "sales",
        apiEndpoint: "http://partner.example.com",
        authType: "oauth2",
        credentials: { clientId: "abc" }
      })
    ).toEqual({
      apiEndpoint: "Use an HTTPS API endpoint.",
      clientSecret: "Client secret is required."
    });
  });

  it("caps exponential backoff delay", () => {
    expect(getBackoffDelayMs(0, 1000, 5000)).toBe(1000);
    expect(getBackoffDelayMs(3, 1000, 5000)).toBe(5000);
  });
});
