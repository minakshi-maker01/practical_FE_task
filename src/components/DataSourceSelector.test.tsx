import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { predefinedSources } from "../data/predefinedSources";
import { DataSourceSelector } from "./DataSourceSelector";

describe("DataSourceSelector", () => {
  it("lists predefined marketing and sales sources and opens custom flow", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onAddCustom = vi.fn();

    render(
      <DataSourceSelector
        sources={predefinedSources}
        selectedSourceId="hubspot"
        onSelect={onSelect}
        onAddCustom={onAddCustom}
      />
    );

    expect(screen.getByRole("option", { name: "HubSpot CRM" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Google Ads" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Add custom data source" })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/marketing and sales source/i), "__add_custom__");

    expect(onAddCustom).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
