import { AlertCircle, CheckCircle2, Clock3, Loader2 } from "lucide-react";
import type { DataSource, ExtractionState, ExtractionStatus } from "../types";
import { useExtractionStatus } from "../hooks/useExtractionStatus";

interface ExtractionStatusPanelProps {
  readonly source: DataSource | null;
}

const stateLabels: Record<ExtractionState, string> = {
  begin: "Data Extraction Begin",
  inProgress: "Data Extraction in Progress",
  failed: "Failed",
  success: "Success"
};

const stateStyles: Record<ExtractionState, string> = {
  begin: "border-signal bg-amber-50 text-amber-900",
  inProgress: "border-sky-400 bg-sky-50 text-sky-900",
  failed: "border-red-400 bg-red-50 text-red-900",
  success: "border-emerald-500 bg-emerald-50 text-emerald-900"
};

export function ExtractionStatusPanel({ source }: ExtractionStatusPanelProps) {
  const { status, isPolling, transientError } = useExtractionStatus(source?.id ?? null);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="connection-title">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="connection-title" className="text-lg font-semibold text-ink">
            API connection status
          </h2>
          <p className="text-sm text-slate-600">
            {source ? `${source.name} endpoint: ${source.apiEndpoint}` : "Select a source to begin polling."}
          </p>
        </div>
        <span className="text-sm text-slate-600" aria-live="polite">
          {isPolling ? "Polling" : "Idle"}
        </span>
      </div>

      {!source ? (
        <div className="mt-5 rounded-md border border-dashed border-slate-300 p-6 text-sm text-slate-600">
          No data source selected.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <LifecycleSteps status={status} />
          {transientError ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
              Status refresh paused briefly: {transientError}
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

interface LifecycleStepsProps {
  readonly status: ExtractionStatus | null;
}

function LifecycleSteps({ status }: LifecycleStepsProps) {
  const currentState = status?.state ?? "begin";
  const states: readonly ExtractionState[] = ["begin", "inProgress", currentState === "failed" ? "failed" : "success"];

  return (
    <ol className="grid gap-3 md:grid-cols-3" aria-live="polite">
      {states.map((state) => (
        <li key={state} className={`rounded-md border p-4 ${state === currentState ? stateStyles[state] : "border-slate-200 bg-slate-50 text-slate-600"}`}>
          <div className="flex items-center gap-2 font-semibold">
            <StateIcon state={state} active={state === currentState} />
            {stateLabels[state]}
          </div>
          <StatusDetail state={state} status={status} />
        </li>
      ))}
    </ol>
  );
}

function StateIcon({ state, active }: { readonly state: ExtractionState; readonly active: boolean }) {
  if (state === "failed") {
    return <AlertCircle aria-hidden="true" size={18} />;
  }
  if (state === "success") {
    return <CheckCircle2 aria-hidden="true" size={18} />;
  }
  if (state === "inProgress" && active) {
    return <Loader2 aria-hidden="true" size={18} className="animate-spin" />;
  }
  return <Clock3 aria-hidden="true" size={18} />;
}

function StatusDetail({ state, status }: { readonly state: ExtractionState; readonly status: ExtractionStatus | null }) {
  if (!status) {
    return <p className="mt-2 text-sm">Waiting for first status update.</p>;
  }

  if (state === "success" && status.lastSuccessAt) {
    return <p className="mt-2 text-sm">Last successful extraction: {formatDateTime(status.lastSuccessAt)}</p>;
  }

  if (state === "failed" && status.state === "failed") {
    return (
      <p className="mt-2 text-sm">
        {status.errorMessage ?? "Extraction failed."} Updated {formatDateTime(status.updatedAt)}.
      </p>
    );
  }

  if (state === status.state) {
    return <p className="mt-2 text-sm">Updated {formatDateTime(status.updatedAt)}.</p>;
  }

  return <p className="mt-2 text-sm">Pending.</p>;
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}
