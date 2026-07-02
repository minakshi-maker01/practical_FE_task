export type AuthType = "apiKey" | "oauth2" | "basic";

export type SourceCategory = "marketing" | "sales";

export interface CredentialsInput {
  readonly apiKey?: string;
  readonly clientId?: string;
  readonly clientSecret?: string;
  readonly username?: string;
  readonly password?: string;
}

export interface DataSource {
  readonly id: string;
  readonly name: string;
  readonly category: SourceCategory;
  readonly apiEndpoint: string;
  readonly authType: AuthType;
  readonly isCustom: boolean;
  readonly credentialStatus: "notConfigured" | "stored";
  readonly createdAt: string;
}

export interface CustomDataSourceInput {
  readonly name: string;
  readonly category: SourceCategory;
  readonly apiEndpoint: string;
  readonly authType: AuthType;
  readonly credentials: CredentialsInput;
}

export type ExtractionState = "begin" | "inProgress" | "failed" | "success";

export interface ExtractionStatus {
  readonly sourceId: string;
  readonly state: ExtractionState;
  readonly updatedAt: string;
  readonly startedAt?: string;
  readonly lastSuccessAt?: string;
  readonly errorMessage?: string;
}

export interface AdminSession {
  readonly email: string;
  readonly displayName: string;
  readonly issuedAt: string;
}
