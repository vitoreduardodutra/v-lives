import type { z } from "zod";

export class ApiHttpError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly data: unknown;

  constructor(status: number, statusText: string, data: unknown) {
    const responseMessage =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : undefined;

    super(responseMessage ?? statusText ?? `HTTP ${status}`);

    this.name = "ApiHttpError";
    this.status = status;
    this.statusText = statusText;
    this.data = data;
  }
}

export class ApiNetworkError extends Error {
  constructor(cause: unknown) {
    super("Não foi possível estabelecer comunicação com a API.", { cause });
    this.name = "ApiNetworkError";
  }
}

export class ApiResponseParseError extends Error {
  constructor(cause: unknown) {
    super("A API retornou uma resposta JSON inválida.", { cause });
    this.name = "ApiResponseParseError";
  }
}

export class ApiResponseValidationError extends Error {
  readonly validationError: z.ZodError;

  constructor(validationError: z.ZodError) {
    super("A resposta da API não corresponde ao formato esperado.", {
      cause: validationError,
    });

    this.name = "ApiResponseValidationError";
    this.validationError = validationError;
  }
}
