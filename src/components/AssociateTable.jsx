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
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(30,64,175,0.2)]">
      <div className="max-h-[650px] overflow-auto">
        <Table className="w-full">
          <TableHeader className="sticky top-0 z-20">
            <TableRow className="table-header-gradient border-0 hover:bg-transparent">
              {headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="h-12 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white/90"
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>

            <TableRow className="border-b border-slate-200 bg-indigo-50/40 hover:bg-indigo-50/40">
              {headers.map((header) => (
                <TableHead key={header.id} className="px-3 py-2">
                  {header.column.getCanFilter() ? (
                    <input
                      value={header.column.getFilterValue() ?? ""}
                      onChange={(e) =>
                        header.column.setFilterValue(e.target.value)
                      }
                      placeholder="Filter..."
                      className="w-full rounded-lg border border-indigo-100 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                    />
                  ) : null}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows.map((row, index) => (
              <TableRow
                key={row.id}
                className={`border-b border-slate-100 transition-colors hover:bg-indigo-50/50 ${index % 2 === 0 ? "bg-white" : "bg-slate-50/60"}`}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3.5 text-sm">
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