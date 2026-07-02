# Admin Persona Login

React, TypeScript, and Tailwind CSS implementation for the Admin Persona Login flow, marketing/sales data-source selection, custom source setup, and extraction lifecycle monitoring.

## Setup

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal.

## Demo Credentials

Admin login:

```text
Email: admin@company.com
Password: AdminDemo123!
```

Sample custom data source:

```text
Source name: Partner Revenue API
Category: Sales
Auth type: API key
API endpoint: https://api.partner-revenue.example.com/v1
API key: demo_partner_key_12345
```

These values are for the local mocked API only. Do not use real provider credentials in the demo app.

## Test And Build

```bash
npm run test
npm run build
npm run lint
```

## Environment Variables

This demo uses a browser-local mocked API, so no secrets are required.

For a production backend, configure secrets outside the client bundle:

```bash
VITE_API_BASE_URL=https://admin-api.example.com
```

Never expose provider API keys, OAuth client secrets, or passwords in `VITE_` variables. Client-side `VITE_` values are public by design. Send credentials once over HTTPS to a backend service and store them in a secret manager.

## Implementation Notes

- The app is split into typed API, validation, hooks, and small UI components.
- Predefined marketing and sales sources are loaded from `src/data/predefinedSources.ts`.
- Custom data sources are persisted through `src/api/mockApi.ts` into `localStorage` for now. Credentials are deliberately redacted; only metadata and `credentialStatus` are stored.
- Extraction status polling lives in `src/hooks/useExtractionStatus.ts` and uses exponential backoff when transient status refreshes fail.
- Forms include labels, validation messages, `aria-invalid`, `role="alert"`, and keyboard-friendly controls.
- Unit tests cover validation, dropdown behavior, the custom source form, retry timing, and extraction status rendering.

## Tradeoffs

- Authentication and source persistence are mocked to keep the deliverable runnable without backend infrastructure.
- Polling simulates lifecycle changes and transient failures. A production integration should replace `mockApi.ts` with authenticated API calls, server-side secret storage, audit logging, and provider-specific error mapping.
