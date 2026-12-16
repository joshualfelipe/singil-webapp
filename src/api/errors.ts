export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

type ErrorBody = { error?: { code?: string; message?: string } };

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

function toApiError(body: unknown, status: number) {
  const error = (body as ErrorBody | undefined)?.error;
  return new ApiError(status, error?.code ?? "UNKNOWN", error?.message ?? "Something went wrong. Try again");
}

// Returns the data of an openapi-fetch result or throws an ApiError (for TanStack Query)
export function unwrap<T>(result: FetchResult<T>): T {
  if (result.data !== undefined) return result.data;
  throw toApiError(result.error, result.response.status);
}
