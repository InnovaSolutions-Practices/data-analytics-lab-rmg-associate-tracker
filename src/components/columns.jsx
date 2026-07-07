import { Link } from "react-router-dom";

import StatusBadge from "./StatusBadge";
import StageBadge from "./StageBadge";

function BenchDaysCell({ days }) {
  const value = Number(days) || 0;
  let colorClass = "text-emerald-600";

  if (value >= 45) colorClass = "text-red-600 font-semibold";
  else if (value >= 30) colorClass = "text-amber-600 font-semibold";

  return <span className={colorClass}>{value}d</span>;
}

export const columns = [
  {
    accessorKey: "empId",
    header: "Emp ID",
    cell: ({ row }) => (
      <Link
        to={`/associate/${row.original.empId}`}
        onClick={(e) => e.stopPropagation()}
        className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
      >
        {row.original.empId}
      </Link>
    ),
  },

  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link
        to={`/associate/${row.original.empId}`}
        className="font-medium text-slate-900 hover:text-blue-700"
      >
        {row.original.name}
      </Link>
    ),
  },

  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },

  {
    accessorKey: "benchDays",
    header: "Days",
    cell: ({ row }) => <BenchDaysCell days={row.original.benchDays} />,
  },

  {
    accessorKey: "experience",
    header: "Exp",
    cell: ({ row }) => (
      <span className="text-slate-700">{row.original.experience}y</span>
    ),
  },

  {
    accessorKey: "skills",
    header: "Skills & Tech Stack",
    cell: ({ row }) => {
      const skills = row.original.skills;
      const text = Array.isArray(skills) ? skills.join(", ") : skills ?? "";

      return (
        <span className="line-clamp-2 max-w-xs text-sm text-slate-600" title={text}>
          {text}
        </span>
      );
    },
  },

  {
    accessorKey: "opportunity",
    header: "Opportunity",
    cell: ({ row }) => (
      <span className="text-sm text-slate-700">
        {row.original.opportunity || "—"}
      </span>
    ),
  },

  {
    accessorKey: "stage",
    header: "Stage",
    cell: ({ row }) => <StageBadge stage={row.original.stage} />,
  },
];
