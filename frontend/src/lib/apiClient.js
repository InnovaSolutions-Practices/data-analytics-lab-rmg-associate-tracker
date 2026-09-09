/**
 * ============================================================
 * API CLIENT
 * ============================================================
 *
 * Thin fetch wrapper for the .NET backend REST API.
 *
 * Configure the base URL by setting VITE_API_BASE_URL in .env:
 *
 *   VITE_API_BASE_URL=https://localhost:7000
 *
 * The backend is expected to return JSON responses.
 * snake_case naming is recommended on the .NET side so that the
 * existing data mappers (associateMappers.js) work without change.
 * You can enable snake_case in .NET with:
 *
 *   builder.Services.AddControllers().AddJsonOptions(o =>
 *       o.JsonSerializerOptions.PropertyNamingPolicy =
 *           JsonNamingPolicy.SnakeCaseLower);
 *
 * ============================================================
 */

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? ""
).replace(/\/$/, "");

if (!BASE_URL) {
  console.warn(
    "[API] VITE_API_BASE_URL is not configured. " +
    "Add it to your .env file to connect to the .NET backend. " +
    "Example: VITE_API_BASE_URL=https://localhost:7000"
  );
}

/**
 * Core fetch wrapper.
 *
 * @param {string} method  - HTTP method
 * @param {string} path    - API path, e.g. "/api/associates"
 * @param {unknown} [body] - JSON-serialisable request body
 * @returns {Promise<unknown>}
 */
async function request(method, path, body) {
  const url = `${BASE_URL}${path}`;

  /** @type {RequestInit} */
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  let res;

  try {
    res = await fetch(url, options);
  } catch (networkError) {
    throw new Error(
      "Cannot reach the server. " +
      "Ensure the backend is running and VITE_API_BASE_URL is set correctly. " +
      `(${networkError.message})`
    );
  }

  // 204 No Content — success, no body to parse
  if (res.status === 204) {
    return null;
  }

  if (!res.ok) {
    let message = `HTTP ${res.status}`;

    try {
      const err = await res.json();
      // Support common .NET ProblemDetails format as well as custom { message }
      if (err?.errors && typeof err.errors === "object") {
        const detailMessages = Object.entries(err.errors)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`)
          .join("; ");
        message = detailMessages || err?.title || message;
      } else {
        message =
          err?.message ??
          err?.title ??
          err?.error ??
          message;
      }
    } catch {
      // Body was not JSON — keep the status code message
    }

    throw new Error(message);
  }

  return res.json();
}

export const apiClient = {
  /** GET {path} */
  get: (path) =>
    request("GET", path),

  /** POST {path} with JSON body */
  post: (path, body) =>
    request("POST", path, body),

  /** PUT {path} with JSON body */
  put: (path, body) =>
    request("PUT", path, body),

  /** PATCH {path} with JSON body */
  patch: (path, body) =>
    request("PATCH", path, body),

  /** DELETE {path} */
  delete: (path) =>
    request("DELETE", path),
};
