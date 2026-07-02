import { LogIn } from "lucide-react";
import { FormEvent, useState } from "react";
import { loginAdmin } from "../api/mockApi";
import type { AdminSession } from "../types";
import { hasErrors, validateAdminLogin, type ValidationErrors } from "../utils/validation";
import { Button } from "./Button";
import { FieldError } from "./FieldError";

interface AdminLoginFormProps {
  readonly onAuthenticated: (session: AdminSession) => void;
}

export function AdminLoginForm({ onAuthenticated }: AdminLoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<ValidationErrors<"email" | "password">>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateAdminLogin(email, password);
    setErrors(validationErrors);

    if (hasErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await loginAdmin(email.trim(), password);
      setPassword("");
      onAuthenticated(session);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" noValidate onSubmit={(event) => void handleSubmit(event)}>
      <div>
        <label className="block text-sm font-semibold text-ink" htmlFor="admin-email">
          Admin email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "admin-email-error" : undefined}
          className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-ink shadow-sm"
        />
        <FieldError id="admin-email-error" message={errors.email} />
      </div>

      <div>
        <label className="block text-sm font-semibold text-ink" htmlFor="admin-password">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "admin-password-error" : undefined}
          className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-ink shadow-sm"
        />
        <FieldError id="admin-password-error" message={errors.password} />
      </div>

      {submitError ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {submitError}
        </div>
      ) : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <LogIn aria-hidden="true" size={18} />
        {isSubmitting ? "Signing in" : "Sign in as Admin"}
      </Button>
    </form>
  );
}
