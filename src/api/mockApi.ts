import { predefinedSources } from "../data/predefinedSources";
import type {
  AdminSession,
  CustomDataSourceInput,
  DataSource,
  ExtractionState,
  ExtractionStatus
} from "../types";

const CUSTOM_SOURCES_KEY = "adminPersona.customSources";
const STATUS_KEY = "adminPersona.extractionStatuses";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function readJson<T>(key: string, fallback: T): T {
  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function nowIso(): string {
  return new Date().toISOString();
}

function redactAndPersistSource(input: CustomDataSourceInput): DataSource {
  return {
    id: `custom-${crypto.randomUUID()}`,
    name: input.name.trim(),
    category: input.category,
    apiEndpoint: input.apiEndpoint.trim(),
    authType: input.authType,
    isCustom: true,
    credentialStatus: "stored",
    createdAt: nowIso()
  };
}

function nextState(current?: ExtractionStatus): ExtractionStatus {
  const updatedAt = nowIso();

  if (!current) {
    return {
      sourceId: "",
      state: "begin",
      startedAt: updatedAt,
      updatedAt
    };
  }

  const transitions: Record<ExtractionState, ExtractionState> = {
    begin: "inProgress",
    inProgress: Math.random() > 0.22 ? "success" : "failed",
    failed: Math.random() > 0.4 ? "inProgress" : "failed",
    success: Math.random() > 0.8 ? "begin" : "success"
  };

  const state = transitions[current.state];

  return {
    ...current,
    state,
    updatedAt,
    startedAt: current.startedAt ?? updatedAt,
    lastSuccessAt: state === "success" ? updatedAt : current.lastSuccessAt,
    errorMessage:
      state === "failed"
        ? "The provider returned a transient authorization or rate-limit error."
        : undefined
  };
}

export async function loginAdmin(email: string, password: string): Promise<AdminSession> {
  await wait(350);

  if (!email.toLowerCase().endsWith("@company.com") || password === "password") {
    throw new Error("Use a company admin account and a stronger password.");
  }

  return {
    email,
    displayName: "Admin",
    issuedAt: nowIso()
  };
}

export async function listDataSources(): Promise<readonly DataSource[]> {
  await wait(200);
  return [...predefinedSources, ...readJson<DataSource[]>(CUSTOM_SOURCES_KEY, [])];
}

export async function createCustomDataSource(input: CustomDataSourceInput): Promise<DataSource> {
  await wait(450);
  const source = redactAndPersistSource(input);
  const currentSources = readJson<DataSource[]>(CUSTOM_SOURCES_KEY, []);
  writeJson(CUSTOM_SOURCES_KEY, [...currentSources, source]);
  return source;
}

export async function getExtractionStatus(sourceId: string): Promise<ExtractionStatus> {
  await wait(250);

  if (Math.random() < 0.08) {
    throw new Error("Status service is temporarily unavailable.");
  }

  const statuses = readJson<Record<string, ExtractionStatus>>(STATUS_KEY, {});
  const status = {
    ...nextState(statuses[sourceId]),
    sourceId
  };

  writeJson(STATUS_KEY, {
    ...statuses,
    [sourceId]: status
  });

  return status;
}
