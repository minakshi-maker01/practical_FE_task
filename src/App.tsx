import { ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { listDataSources } from "./api/mockApi";
import { AdminLoginForm } from "./components/AdminLoginForm";
import { CustomDataSourceModal } from "./components/CustomDataSourceModal";
import { DataSourceSelector } from "./components/DataSourceSelector";
import { ExtractionStatusPanel } from "./components/ExtractionStatusPanel";
import type { AdminSession, DataSource } from "./types";

export function App() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [sources, setSources] = useState<readonly DataSource[]>([]);
  const [selectedSourceId, setSelectedSourceId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSources(): Promise<void> {
      try {
        const nextSources = await listDataSources();
        if (!cancelled) {
          setSources(nextSources);
          setSelectedSourceId((current) => current || nextSources[0]?.id || "");
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Unable to load data sources.");
        }
      }
    }

    void loadSources();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedSource = useMemo(
    () => sources.find((source) => source.id === selectedSourceId) ?? null,
    [selectedSourceId, sources]
  );

  function handleCreatedSource(source: DataSource): void {
    setSources((current) => [...current, source]);
    setSelectedSourceId(source.id);
  }

  return (
    <main className="min-h-screen bg-[#f7faf9] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-brand text-white">
                <ShieldCheck aria-hidden="true" size={24} />
              </span>
              <div>
                <h1 className="text-3xl font-bold text-ink">Admin Persona Login</h1>
                <p className="text-sm text-slate-600">Secure access for source configuration and extraction monitoring.</p>
              </div>
            </div>
          </div>
          {session ? (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
              Signed in as {session.email}
            </div>
          ) : null}
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(320px,380px)_1fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="login-title">
            <h2 id="login-title" className="text-xl font-semibold text-ink">
              Admin sign in
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-600">
              Use a company admin account to manage marketing and sales source connections.
            </p>
            <AdminLoginForm onAuthenticated={setSession} />
          </section>

          {session ? (
            <div className="space-y-6">
              {loadError ? (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                  {loadError}
                </div>
              ) : null}
              <DataSourceSelector
                sources={sources}
                selectedSourceId={selectedSourceId}
                onSelect={setSelectedSourceId}
                onAddCustom={() => setIsModalOpen(true)}
              />
              <ExtractionStatusPanel source={selectedSource} />
            </div>
          ) : (
            <section className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm" aria-labelledby="locked-title">
              <h2 id="locked-title" className="text-xl font-semibold text-ink">
                Admin console locked
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Sign in to configure sources and monitor extraction status.
              </p>
            </section>
          )}
        </div>
      </div>

      <CustomDataSourceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleCreatedSource}
      />
    </main>
  );
}
