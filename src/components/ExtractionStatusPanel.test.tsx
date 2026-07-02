import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DataSource } from "../types";
import { ExtractionStatusPanel } from "./ExtractionStatusPanel";

vi.mock("../hooks/useExtractionStatus", () => ({
  useExtractionStatus: () => ({
    status: {
      sourceId: "hubspot",
      state: "success",
      updatedAt: "2026-07-02T12:00:00.000Z",
      startedAt: "2026-07-02T11:58:00.000Z",
      lastSuccessAt: "2026-07-02T12:00:00.000Z"
    },
    isPolling: true,
    transientError: null
  })
}));

const source: DataSource = {
  id: "hubspot",
  name: "HubSpot CRM",
  category: "sales",
  apiEndpoint: "https://api.hubapi.com",
  authType: "oauth2",
  isCustom: false,
  credentialStatus: "notConfigured",
  createdAt: "2026-07-02T00:00:00.000Z"
};

describe("ExtractionStatusPanel", () => {
  it("shows success state and last successful extraction time", () => {
    render(<ExtractionStatusPanel source={source} />);

    expect(screen.getByText("Success")).toBeInTheDocument();
    expect(screen.getByText(/Last successful extraction:/i)).toBeInTheDocument();
    expect(screen.getByText("Polling")).toBeInTheDocument();
  });
});
