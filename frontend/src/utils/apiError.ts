export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong.",
): string {
  if (
    typeof error !== "object" ||
    error === null
  ) {
    return fallback;
  }

  const errorObject =
    error as {
      data?: unknown;
      error?: string;
      status?: number;
    };

  const data = errorObject.data;

  if (typeof data === "string") {
    return data;
  }

  if (
    typeof data === "object" &&
    data !== null
  ) {
    const dataObject =
      data as {
        message?: unknown;
        error?: unknown;
      };

    if (
      Array.isArray(
        dataObject.message,
      )
    ) {
      return dataObject.message.join(
        ", ",
      );
    }

    if (
      typeof dataObject.message ===
      "string"
    ) {
      return dataObject.message;
    }

    if (
      typeof dataObject.error ===
      "string"
    ) {
      return dataObject.error;
    }
  }

  if (
    typeof errorObject.error ===
    "string"
  ) {
    return errorObject.error;
  }

  return fallback;
}