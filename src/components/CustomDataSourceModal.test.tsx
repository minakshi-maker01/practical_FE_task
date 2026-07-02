import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CustomDataSourceModal } from "./CustomDataSourceModal";

vi.mock("../api/mockApi", () => ({
  createCustomDataSource: vi.fn(() => Promise.resolve({
    id: "custom-1",
    name: "Partner CRM",
    category: "sales",
    apiEndpoint: "https://partner.example.com",
    authType: "apiKey",
    isCustom: true,
    credentialStatus: "stored",
    createdAt: "2026-07-02T00:00:00.000Z"
  }))
}));

describe("CustomDataSourceModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates required custom source fields", async () => {
    const user = userEvent.setup();

    render(<CustomDataSourceModal isOpen onClose={vi.fn()} onCreated={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /save source/i }));

    expect(screen.getByText("Source name is required.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid HTTPS API endpoint.")).toBeInTheDocument();
    expect(screen.getByText("API key is required.")).toBeInTheDocument();
  });
});
