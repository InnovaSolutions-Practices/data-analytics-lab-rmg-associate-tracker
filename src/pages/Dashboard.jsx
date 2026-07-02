import DashboardHeader from "../components/DashboardHeader";
import AssociateTable from "../components/AssociateTable";

import associates from "../data/associates";
import { useEffect, useState } from "react";
import TableSkeleton from "../components/TableSkeleton";
import EmptyState from "../components/EmptyState";

function Dashboard() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 p-4">

      <div className="w-full bg-white p-4 shadow rounded-xl">

        <DashboardHeader
          total={associates.length}
          totalRecords={associates.length}
          onClearFilters={() => window.location.reload()}
        />

        {loading ? (
          <TableSkeleton />
        ) : (
          <AssociateTable associates={associates} />
        )}

      </div>

    </div>
  );
}

export default Dashboard;