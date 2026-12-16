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

const STATUS_MESSAGES: Record<number, string> = {
  401: "Your session expired",
  403: "You’re not a member of this group",
  404: "This item no longer exists",
  429: "Too many requests. Try again in a moment",
};

const DEFAULT_MESSAGE = "Something went wrong. Try again";

// Wording for a failed load (spec section 9); falls back to the generic message
export function loadErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return CODE_MESSAGES[error.code] ?? STATUS_MESSAGES[error.status] ?? DEFAULT_MESSAGE;
  return DEFAULT_MESSAGE;
}

const CODE_MESSAGES: Record<string, string> = {
  CONFLICT: "Someone just changed this. Reload to see the latest",
  BALANCE_CHANGED: "The balance changed. Review the new amount",
  NOT_A_MEMBER: STATUS_MESSAGES[403],
  MEMBER_NOT_FOUND: STATUS_MESSAGES[404],
  SCHEMA_MISMATCH: "The server’s database is out of date. Ask the admin to apply the latest migrations",
};

// Wording for a failed save: spec text for known codes, generic text for rate limits and server
// errors, otherwise the server's own message (validation errors name the exact problem)
export function saveErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return DEFAULT_MESSAGE;
  if (CODE_MESSAGES[error.code]) return CODE_MESSAGES[error.code];
  if (error.status === 429) return STATUS_MESSAGES[429];
  if (error.status >= 500) return DEFAULT_MESSAGE;
  return error.message;
}

export function isApiCode(error: unknown, code: string): boolean {
  return error instanceof ApiError && error.code === code;
}

export function isApiStatus(error: unknown, ...statuses: number[]): boolean {
  return error instanceof ApiError && statuses.includes(error.status);
}

// Errors where trying the same request again can never help (4xx except rate limiting)
export function isClientError(error: unknown): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429;
}

// True when the user cannot see this group (forbidden or deleted), so retrying is pointless
export function isGroupGone(error: unknown): boolean {
  return isApiStatus(error, 403, 404);
}
