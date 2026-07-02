import type { DataSource } from "../types";

const createdAt = "2026-07-02T00:00:00.000Z";

export const predefinedSources: readonly DataSource[] = [
  {
    id: "hubspot",
    name: "HubSpot CRM",
    category: "sales",
    apiEndpoint: "https://api.hubapi.com",
    authType: "oauth2",
    isCustom: false,
    credentialStatus: "notConfigured",
    createdAt
  },
  {
    id: "salesforce",
    name: "Salesforce Sales Cloud",
    category: "sales",
    apiEndpoint: "https://login.salesforce.com",
    authType: "oauth2",
    isCustom: false,
    credentialStatus: "notConfigured",
    createdAt
  },
  {
    id: "google-ads",
    name: "Google Ads",
    category: "marketing",
    apiEndpoint: "https://googleads.googleapis.com",
    authType: "oauth2",
    isCustom: false,
    credentialStatus: "notConfigured",
    createdAt
  },
  {
    id: "mailchimp",
    name: "Mailchimp Marketing",
    category: "marketing",
    apiEndpoint: "https://server.api.mailchimp.com/3.0",
    authType: "apiKey",
    isCustom: false,
    credentialStatus: "notConfigured",
    createdAt
  }
];
