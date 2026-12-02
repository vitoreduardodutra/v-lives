import { getWebPublicConfig } from "../config";
import {
  ApiHttpError,
  ApiNetworkError,
  ApiResponseParseError,
  ApiResponseValidationError,
} from "./errors";
import type { z } from "zod";

type ApiRequestOptions<TSchema extends z.ZodType | undefined> = Omit<RequestInit, "credentials"> & {
  schema?: TSchema;
};

function buildApiUrl(path: string): string {
  const baseUrl = getWebPublicConfig().NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  const normalizedPath = path.replace(/^\/+/, "");

  return `${baseUrl}/${normalizedPath}`;
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();

  if (!text) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json") || contentType.includes("+json")) {
    try {
      return JSON.parse(text) as unknown;
    } catch (cause) {
      if (response.ok) {
        throw new ApiResponseParseError(cause);
      }

      return text;
    }
  }

  return text;
}

export async function apiRequest<TSchema extends z.ZodType | undefined = undefined>(
  path: string,
  options: ApiRequestOptions<TSchema> = {},
): Promise<TSchema extends z.ZodType ? z.output<TSchema> : unknown> {
  const { schema, ...requestOptions } = options;

  let response: Response;

  try {
    response = await fetch(buildApiUrl(path), {
      ...requestOptions,
      credentials: "include",
    });
  } catch (cause) {
    throw new ApiNetworkError(cause);
  }

  const data = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiHttpError(response.status, response.statusText, data);
  }

  if (schema) {
    const result = schema.safeParse(data);

    if (!result.success) {
      throw new ApiResponseValidationError(result.error);
    }

    return result.data as TSchema extends z.ZodType ? z.output<TSchema> : never;
  }

  return data as TSchema extends z.ZodType ? z.output<TSchema> : unknown;
}
