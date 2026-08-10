import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function TablePagination({ table }) {
  return (
    <div className="relative z-30 flex flex-col gap-3 border-t border-indigo-100 bg-gradient-to-r from-indigo-50/50 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Left Side */}
      <div className="flex items-center gap-4">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-medium">
            {table.getRowModel().rows.length}
          </span>{" "}
          of{" "}
          <span className="font-medium">
            {table.getPrePaginationRowModel().rows.length}
          </span>{" "}
          rows
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Rows per page
          </span>

          <Select
            value={String(table.getState().pagination.pageSize)}
            onValueChange={(value) =>
              table.setPageSize(Number(value))
            }
          >
            <SelectTrigger className="h-9 w-[4.5rem] bg-white">
              <SelectValue />
            </SelectTrigger>

            <SelectContent
              position="popper"
              side="top"
              align="end"
              sideOffset={6}
              className="z-[200] min-w-[4.5rem]"
            >
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">
          Page{" "}
          {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </span>

        <Button
          variant="outline"
          size="icon"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default TablePagination;