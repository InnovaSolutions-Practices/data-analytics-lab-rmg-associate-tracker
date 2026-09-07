import { apiClient } from "../lib/apiClient";

/**
 * ============================================================
 * PRACTICE SERVICE
 * ============================================================
 *
 * .NET endpoints:
 *   GET /api/practices                          → { id, name }[]
 *   GET /api/sub-practices?practiceId={id}      → { id, name }[]
 *
 * ============================================================
 */

export async function getPractices() {
  const data = await apiClient.get(
    "/api/practices"
  );

  return data ?? [];
}

export async function getSubPractices(
  practiceId
) {
  if (!practiceId) {
    return [];
  }

  const data = await apiClient.get(
    `/api/sub-practices?practiceId=${encodeURIComponent(practiceId)}`
  );

  return data ?? [];
}