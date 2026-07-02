// import {
//     Table,
//     TableBody,
//     TableCell,
//     TableHead,
//     TableHeader,
//     TableRow,
// } from "@/components/ui/table";
// import { RotateCcw } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";

// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";

// import StatusBadge from "./StatusBadge";

// function AssociateTable({
//     associates,
//     filters,
//     setFilters
// }) {
//     return (
//         <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white shadow-sm">
//             <Table className="w-full border-collapse">
//                 <TableHeader>
//                     {/* Header */}
//                     <TableRow className="border-b bg-gray-100">
//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Emp ID
//                         </TableHead>

//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Name
//                         </TableHead>

//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Status
//                         </TableHead>

//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Days
//                         </TableHead>

//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Exp
//                         </TableHead>

//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Skills & Tech Stack
//                         </TableHead>

//                         <TableHead className="border-r font-semibold text-gray-700">
//                             Opportunity
//                         </TableHead>

//                         <TableHead className="font-semibold text-gray-700">
//                             Stage
//                         </TableHead>
//                     </TableRow>

//                     {/* Filters */}
//                     <TableRow className="border-b bg-white">
//                         <TableHead className="border-r p-2">
//                             <Input
//                                 placeholder="Search"
//                                 value={filters.empId}
//                                 onChange={(e) =>
//                                     setFilters({
//                                         ...filters,
//                                         empId: e.target.value
//                                     })
//                                 }
//                             />
//                         </TableHead>

//                         <TableHead className="border-r p-2">
//                             <Input
//                                 placeholder="Search..."
//                                 value={filters.name}
//                                 onChange={(e) =>
//                                     setFilters({
//                                         ...filters,
//                                         name: e.target.value
//                                     })
//                                 }
//                             />
//                         </TableHead>

//                         <TableHead className="border-r p-2">
//                             <Select
//                                 value={filters.status}
//                                 onValueChange={(value) =>
//                                     setFilters({
//                                         ...filters,
//                                         status: value
//                                     })
//                                 }
//                             >

//                                 <SelectTrigger>

//                                     <SelectValue />

//                                 </SelectTrigger>

//                                 <SelectContent>

//                                     <SelectItem value="all">All</SelectItem>

//                                     <SelectItem value="Available">
//                                         Available
//                                     </SelectItem>

//                                     <SelectItem value="RIF">
//                                         RIF
//                                     </SelectItem>

//                                 </SelectContent>

//                             </Select>
//                         </TableHead>

//                         <TableHead className="border-r p-2">
//                             <Select
//                                 value={filters.bench}
//                                 onValueChange={(value) =>
//                                     setFilters({
//                                         ...filters,
//                                         bench: value
//                                     })
//                                 }
//                             >

//                                 <SelectTrigger>

//                                     <SelectValue />

//                                 </SelectTrigger>

//                                 <SelectContent>

//                                     <SelectItem value="all">All</SelectItem>

//                                     <SelectItem value="30">30+</SelectItem>

//                                     <SelectItem value="45">45+</SelectItem>

//                                     <SelectItem value="60">60+</SelectItem>

//                                 </SelectContent>

//                             </Select>
//                         </TableHead>

//                         <TableHead className="border-r p-2">
//                             <Input
//                                 placeholder="Ex: 5"

//                                 value={filters.experience}

//                                 onChange={(e) =>

//                                     setFilters({

//                                         ...filters,

//                                         experience: e.target.value

//                                     })

//                                 }

//                             />
//                         </TableHead>

//                         <TableHead className="border-r p-2">
//                             <Input

//                                 placeholder="e.g Kafka"

//                                 value={filters.skills}

//                                 onChange={(e) =>

//                                     setFilters({

//                                         ...filters,

//                                         skills: e.target.value

//                                     })

//                                 }

//                             />
//                         </TableHead>

//                         <TableHead className="border-r p-2"></TableHead>

//                         <TableHead className="p-2">
//                             <Select

//                                 value={filters.stage}

//                                 onValueChange={(value) =>

//                                     setFilters({

//                                         ...filters,

//                                         stage: value

//                                     })

//                                 }

//                             >

//                                 <SelectTrigger>

//                                     <SelectValue />

//                                 </SelectTrigger>

//                                 <SelectContent>

//                                     <SelectItem value="all">

//                                         All stages

//                                     </SelectItem>

//                                     <SelectItem value="Identified">

//                                         Identified

//                                     </SelectItem>

//                                     <SelectItem value="Submitted">

//                                         Submitted

//                                     </SelectItem>

//                                     <SelectItem value="Customer Eval">

//                                         Customer Eval

//                                     </SelectItem>

//                                 </SelectContent>

//                             </Select>
//                         </TableHead>
//                     </TableRow>
//                 </TableHeader>

//                 <TableBody>
//                     {associates.map((associate) => (
//                         <TableRow
//                             key={associate.id}
//                             className="border-b hover:bg-gray-50 transition-colors"
//                         >
//                             <TableCell className="border-r">
//                                 {associate.empId}
//                             </TableCell>

//                             <TableCell className="border-r font-medium text-blue-600 hover:underline cursor-pointer">
//                                 {associate.name}
//                             </TableCell>

//                             <TableCell className="border-r">
//                                 <StatusBadge status={associate.status} />
//                             </TableCell>

//                             <TableCell className="border-r">
//                                 {associate.benchDays}d
//                             </TableCell>

//                             <TableCell className="border-r">
//                                 {associate.experience}
//                             </TableCell>

//                             <TableCell className="border-r">
//                                 {associate.skills}
//                             </TableCell>

//                             <TableCell className="border-r">
//                                 {associate.opportunity}
//                             </TableCell>

//                             <TableCell>
//                                 {associate.stage}
//                             </TableCell>
//                         </TableRow>
//                     ))}
//                 </TableBody>
//             </Table>
//         </div>
//     );
// }

// export default AssociateTable;
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { useMemo, useState } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { columns } from "./columns";
import TablePagination from "./TablePagination";
import EmptyState from "./EmptyState";

function AssociateTable({ associates }) {

  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);

  const table = useReactTable({
    data: associates,
    columns: useMemo(() => columns, []),

    state: {
      sorting,
      columnFilters,
    },

    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,

    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),

    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  if (!associates.length) {
    return <EmptyState />;
  }

  const headers = table.getHeaderGroups()[0].headers;

  return (
    <div className="rounded-xl border border-gray-300 shadow-sm overflow-hidden">

      <div className="max-h-[650px] overflow-auto">

        <Table className="border-collapse w-full">

          {/* ================= HEADER ================= */}
          <TableHeader className="sticky top-0 z-20 bg-white">

            {/* COLUMN HEADERS */}
            <TableRow className="bg-slate-100">
              {headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="border border-gray-300 font-semibold text-gray-700"
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>

            {/* FILTER ROW */}
            <TableRow className="bg-white">

              {headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="border border-gray-300 p-1"
                >
                  {header.column.getCanFilter() ? (
                    <input
                      value={header.column.getFilterValue() ?? ""}
                      onChange={(e) =>
                        header.column.setFilterValue(e.target.value)
                      }
                      placeholder="Filter..."
                      className="w-full border border-gray-300 p-1 text-sm rounded"
                    />
                  ) : null}
                </TableHead>
              ))}

            </TableRow>

          </TableHeader>

          {/* ================= BODY ================= */}
          <TableBody>

            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="hover:bg-slate-50 transition"
              >

                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="border border-gray-300"
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}

              </TableRow>
            ))}

          </TableBody>

        </Table>

      </div>

      <TablePagination table={table} />

    </div>
  );
}

export default AssociateTable;