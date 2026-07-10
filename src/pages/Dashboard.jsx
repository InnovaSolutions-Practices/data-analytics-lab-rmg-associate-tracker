import DashboardHeader from "../components/DashboardHeader";
import DashboardStats from "../components/DashboardStats";
import AssociateTable from "../components/AssociateTable";
import TableSkeleton from "../components/TableSkeleton";
import EmptyState from "../components/EmptyState";
import BulkUploadDialog from "../components/BulkUploadDialog";
import PageShell from "../components/layout/PageShell";

import { fetchAssociates } from "../lib/associatesApi";
import { useCallback, useEffect, useState } from "react";

function Dashboard() {
  const [associates, setAssociates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [importOpen, setImportOpen] = useState(false);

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
    <PageShell>
      <DashboardHeader
        total={associates.length}
        totalRecords={associates.length}
        onClearFilters={() => window.location.reload()}
        onImportClick={() => setImportOpen(true)}
      />

      <BulkUploadDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onSuccess={loadAssociates}
      />

      {!loading && !error && associates.length > 0 && (
        <DashboardStats associates={associates} />
      )}

      <div className="page-card">
        <div className="relative z-10 mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Associate Registry</h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter, sort, and open profiles from the bench list
            </p>
          </div>
          <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:inline-flex">
            Live from Supabase
          </span>
        </div>

        {error && (
          <div className="alert-error mb-5">
            <p>{error}</p>
            <button
              type="button"
              onClick={loadAssociates}
              className="mt-2 font-medium text-red-800 underline"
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
          !error && <EmptyState onImportClick={() => setImportOpen(true)} />
        )}
      </div>
    </PageShell>
  );
}

export default Dashboard;
