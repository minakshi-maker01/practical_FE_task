import { FormEvent, useId, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { createCustomDataSource } from "../api/mockApi";
import type { AuthType, CustomDataSourceInput, DataSource, SourceCategory } from "../types";
import {
  hasErrors,
  validateCustomDataSource,
  type CustomSourceField,
  type ValidationErrors
} from "../utils/validation";
import { Button } from "./Button";
import { FieldError } from "./FieldError";

interface CustomDataSourceModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onCreated: (source: DataSource) => void;
}

const initialInput: CustomDataSourceInput = {
  name: "",
  category: "marketing",
  apiEndpoint: "",
  authType: "apiKey",
  credentials: {}
};

export function CustomDataSourceModal({ isOpen, onClose, onCreated }: CustomDataSourceModalProps) {
  const titleId = useId();
  const [input, setInput] = useState<CustomDataSourceInput>(initialInput);
  const [errors, setErrors] = useState<ValidationErrors<CustomSourceField>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const credentialHint = useMemo(() => {
    if (input.authType === "oauth2") {
      return "Store the OAuth client details in a backend secret manager in production.";
    }
    if (input.authType === "basic") {
      return "Basic credentials are sent once to the mock API and not displayed after save.";
    }
    return "API keys are accepted as secrets and only a stored/not configured flag is persisted.";
  }, [input.authType]);

  if (!isOpen) {
    return null;
  }

  function updateField<K extends keyof CustomDataSourceInput>(
    field: K,
    value: CustomDataSourceInput[K]
  ): void {
    setInput((current) => ({ ...current, [field]: value }));
  }

  function updateCredential(field: string, value: string): void {
    setInput((current) => ({
      ...current,
      credentials: {
        ...current.credentials,
        [field]: value
      }
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitError(null);
    const validationErrors = validateCustomDataSource(input);
    setErrors(validationErrors);

    if (hasErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createCustomDataSource(input);
      onCreated(created);
      setInput(initialInput);
      setErrors({});
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to save custom source.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-xl font-semibold text-ink">
              Add custom data source
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Configure a marketing or sales provider that is not in the predefined list.
            </p>
          </div>
          <Button type="button" variant="ghost" onClick={onClose} aria-label="Close custom source form">
            <X aria-hidden="true" size={18} />
          </Button>
        </div>

        <form className="mt-6 grid gap-4 sm:grid-cols-2" noValidate onSubmit={(event) => void handleSubmit(event)}>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-ink" htmlFor="source-name">
              Source name
            </label>
            <input
              id="source-name"
              value={input.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "source-name-error" : undefined}
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            />
            <FieldError id="source-name-error" message={errors.name} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink" htmlFor="source-category">
              Category
            </label>
            <select
              id="source-category"
              value={input.category}
              onChange={(event) => updateField("category", event.target.value as SourceCategory)}
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            >
              <option value="marketing">Marketing</option>
              <option value="sales">Sales</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink" htmlFor="auth-type">
              Auth type
            </label>
            <select
              id="auth-type"
              value={input.authType}
              onChange={(event) =>
                setInput((current) => ({
                  ...current,
                  authType: event.target.value as AuthType,
                  credentials: {}
                }))
              }
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            >
              <option value="apiKey">API key</option>
              <option value="oauth2">OAuth 2.0</option>
              <option value="basic">Basic auth</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-ink" htmlFor="api-endpoint">
              API endpoint
            </label>
            <input
              id="api-endpoint"
              type="url"
              inputMode="url"
              placeholder="https://api.example.com"
              value={input.apiEndpoint}
              onChange={(event) => updateField("apiEndpoint", event.target.value)}
              aria-invalid={Boolean(errors.apiEndpoint)}
              aria-describedby={errors.apiEndpoint ? "api-endpoint-error" : undefined}
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            />
            <FieldError id="api-endpoint-error" message={errors.apiEndpoint} />
          </div>

          <div className="sm:col-span-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {credentialHint}
          </div>

          <CredentialFields
            authType={input.authType}
            errors={errors}
            values={input.credentials}
            onChange={updateCredential}
          />

          {submitError ? (
            <div className="sm:col-span-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {submitError}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Plus aria-hidden="true" size={18} />
              {isSubmitting ? "Saving" : "Save source"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CredentialFieldsProps {
  readonly authType: AuthType;
  readonly values: CustomDataSourceInput["credentials"];
  readonly errors: ValidationErrors<CustomSourceField>;
  readonly onChange: (field: string, value: string) => void;
}

function CredentialFields({ authType, values, errors, onChange }: CredentialFieldsProps) {
  if (authType === "oauth2") {
    return (
      <>
        <SecretField id="client-id" label="Client ID" value={values.clientId ?? ""} error={errors.clientId} onChange={(value) => onChange("clientId", value)} />
        <SecretField id="client-secret" label="Client secret" value={values.clientSecret ?? ""} error={errors.clientSecret} onChange={(value) => onChange("clientSecret", value)} />
      </>
    );
  }

  if (authType === "basic") {
    return (
      <>
        <SecretField id="basic-username" label="Username" value={values.username ?? ""} error={errors.username} onChange={(value) => onChange("username", value)} />
        <SecretField id="basic-password" label="Password" type="password" value={values.password ?? ""} error={errors.password} onChange={(value) => onChange("password", value)} />
      </>
    );
  }

  return (
    <div className="sm:col-span-2">
      <SecretField id="api-key" label="API key" type="password" value={values.apiKey ?? ""} error={errors.apiKey} onChange={(value) => onChange("apiKey", value)} />
    </div>
  );
}

interface SecretFieldProps {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly error?: string;
  readonly type?: "text" | "password";
  readonly onChange: (value: string) => void;
}

function SecretField({ id, label, value, error, type = "text", onChange }: SecretFieldProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
