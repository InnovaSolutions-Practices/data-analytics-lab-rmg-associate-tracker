import { Link } from "react-router-dom";

import StatusBadge from "./StatusBadge";
import StageBadge from "./StageBadge";

export const columns = [
  {
    accessorKey: "empId",
    header: "Emp ID",
    cell: ({ row }) => (
      <Link
        to={`/associate/${row.original.empId}`}
        onClick={(e) => e.stopPropagation()}
        className="font-medium text-blue-600 hover:underline"
      >
        {row.original.empId}
      </Link>
    ),
  },

  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <span className="font-medium">
        {row.original.name}
      </span>
    ),
  },

  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge status={row.original.status} />
    ),
  },

  {
    accessorKey: "benchDays",
    header: "Days",
    cell: ({ row }) => `${row.original.benchDays}d`,
  },

  {
    accessorKey: "experience",
    header: "Exp",
  },

  {
    accessorKey: "skills",
    header: "Skills & Tech Stack",
    cell: ({ row }) => {
      const skills = row.original.skills;
      if (Array.isArray(skills)) return skills.join(", ");
      return skills ?? "";
    },
  },

  {
    accessorKey: "opportunity",
    header: "Opportunity",
  },

  {
    accessorKey: "stage",
    header: "Stage",
    cell: ({ row }) => (
      <StageBadge stage={row.original.stage} />
    ),
  },
];