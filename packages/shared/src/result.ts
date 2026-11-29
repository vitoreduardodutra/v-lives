export type Result<TData, TError = Error> =
  { ok: true; value: TData } | { ok: false; error: TError };

export function ok<TData>(value: TData): Result<TData, never> {
  return { ok: true, value };
}

export function err<TError>(error: TError): Result<never, TError> {
  return { ok: false, error };
}
