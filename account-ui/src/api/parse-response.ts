const ERROR_FIELDS = ["error", "errorMessage"];
const ERROR_DESCRIPTION_FIELD = "error_description";

export class ApiError extends Error {
  description?: string;

  constructor(message: string, description?: string) {
    super(message);
    this.name = "ApiError";
    this.description = description;
  }
}

function field(data: unknown, name: string): string | undefined {
  if (typeof data === "object" && data !== null && name in data) {
    const value = (data as Record<string, unknown>)[name];
    if (typeof value === "string") return value;
  }
  return undefined;
}

export const getNetworkErrorMessage = (data: unknown) =>
  ERROR_FIELDS.map((name) => field(data, name)).find(Boolean);

export const getNetworkErrorDescription = (data: unknown) => field(data, ERROR_DESCRIPTION_FIELD);

/** Parses a JSON response, or throws an ApiError with Keycloak's error message. */
export async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  if (!contentType?.includes("application/json")) {
    if (!response.ok) throw new ApiError(`${response.status} ${response.statusText}`.trim());
    throw new Error(`Expected a JSON response, got '${contentType}'.`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Unable to parse response as valid JSON.", { cause: error });
  }

  if (!response.ok) {
    const message = getNetworkErrorMessage(data);
    throw new ApiError(message ?? `${response.status}`, getNetworkErrorDescription(data));
  }
  return data as T;
}
