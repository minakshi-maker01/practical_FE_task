import { Database, Plus } from "lucide-react";
import type { DataSource } from "../types";
import { Button } from "./Button";

interface DataSourceSelectorProps {
  readonly sources: readonly DataSource[];
  readonly selectedSourceId: string;
  readonly onSelect: (sourceId: string) => void;
  readonly onAddCustom: () => void;
}

const addCustomValue = "__add_custom__";

export function DataSourceSelector({
  sources,
  selectedSourceId,
  onSelect,
  onAddCustom
}: DataSourceSelectorProps) {
  function handleChange(value: string): void {
    if (value === addCustomValue) {
      onAddCustom();
      return;
    }
    onSelect(value);
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="data-source-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Database aria-hidden="true" size={20} className="text-brand" />
            <h2 id="data-source-title" className="text-lg font-semibold text-ink">
              Data source
            </h2>
          </div>
          <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="data-source-select">
            Marketing and sales source
          </label>
          <select
            id="data-source-select"
            value={selectedSourceId}
            onChange={(event) => handleChange(event.target.value)}
            className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-ink"
          >
            <option value="" disabled>
              Select a data source
            </option>
            <optgroup label="Marketing">
              {sources
                .filter((source) => source.category === "marketing")
                .map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Sales">
              {sources
                .filter((source) => source.category === "sales")
                .map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.name}
                  </option>
                ))}
            </optgroup>
            <option value={addCustomValue}>Add custom data source</option>
          </select>
        </div>
        <Button type="button" variant="secondary" onClick={onAddCustom}>
          <Plus aria-hidden="true" size={18} />
          Add custom
        </Button>
      </div>
    </section>
  );
}
