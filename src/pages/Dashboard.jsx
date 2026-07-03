import DashboardHeader from "../components/DashboardHeader";
import AssociateTable from "../components/AssociateTable";
import TableSkeleton from "../components/TableSkeleton";
import EmptyState from "../components/EmptyState";

import { fetchAssociates } from "../lib/associatesApi";
import { useCallback, useEffect, useState } from "react";

function Dashboard() {
  const [associates, setAssociates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAssociates = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchAssociates();
      setAssociates(data);
    } catch (err) {
      const message = err.message || "Failed to load associates.";
      const isNetworkError =
        message.includes("Failed to fetch") ||
        message.includes("NetworkError");

      setError(
        isNetworkError
          ? "Cannot reach Supabase. Check your VITE_SUPABASE_URL in .env matches Project Settings → API, then restart the dev server."
          : message
      );
      setAssociates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssociates();
  }, [loadAssociates]);

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="w-full rounded-xl bg-white p-4 shadow">
        <DashboardHeader
          total={associates.length}
          totalRecords={associates.length}
          onClearFilters={() => window.location.reload()}
        />

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={loadAssociates}
              className="mt-2 font-medium underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <TableSkeleton />
        ) : associates.length ? (
          <AssociateTable associates={associates} />
        ) : (
          !error && <EmptyState />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
