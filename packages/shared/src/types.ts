export type Brand<TValue, TBrand extends string> = TValue & {
  readonly __brand: TBrand;
};

export type SessionId = Brand<string, "SessionId">;
export type ViewerId = Brand<string, "ViewerId">;

export function asSessionId(value: string): SessionId {
  return value as SessionId;
}

export function asViewerId(value: string): ViewerId {
  return value as ViewerId;
}

export type ServiceStatus = "ok" | "degraded" | "down";

export interface HealthReport {
  status: ServiceStatus;
  service: string;
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
}
