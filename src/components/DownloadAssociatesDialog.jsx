import { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Table2,
  Rows3,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { fetchAssociates } from "@/lib/associatesApi";
import { downloadAssociatesExcel } from "@/lib/excelexport";

function DownloadAssociatesDialog({ open, onOpenChange }) {
  const [associates, setAssociates] = useState([]);

  const [selectedPractices, setSelectedPractices] = useState([]);
  const [selectedSubPractices, setSelectedSubPractices] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await fetchAssociates();
        setAssociates(data || []);
      } catch (err) {
        console.error("Failed to load associates:", err);
        setError(err?.message || "Failed to load associates.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [open]);

  useEffect(() => {
    if (!open) {
      setSelectedPractices([]);
      setSelectedSubPractices([]);
      setSelectedStatuses([]);
      setError("");
      setDownloading(false);
    }
  }, [open]);

  const practices = useMemo(() => {
    return [
      ...new Set(
        associates
          .map((associate) => associate.practiceName)
          .filter(Boolean)
      ),
    ].sort();
  }, [associates]);

  const subPractices = useMemo(() => {
    const filtered =
      selectedPractices.length === 0
        ? associates
        : associates.filter((associate) =>
            selectedPractices.includes(associate.practiceName)
          );

    return [
      ...new Set(
        filtered
          .map((associate) => associate.subPracticeName)
          .filter(Boolean)
      ),
    ].sort();
  }, [associates, selectedPractices]);

  const statuses = useMemo(() => {
    return [
      ...new Set(
        associates
          .map((associate) => associate.status)
          .filter(Boolean)
      ),
    ].sort();
  }, [associates]);

  const removeValue = (value, currentValues, setter) => {
    setter(currentValues.filter((item) => item !== value));
  };

  const addValue = (event, currentValues, setter) => {
    const value = event.target.value;

    if (!value) {
      return;
    }

    if (!currentValues.includes(value)) {
      setter([...currentValues, value]);
    }

    event.target.value = "";
  };

  const filteredCount = useMemo(() => {
    return associates.filter((associate) => {
      const practiceMatch =
        selectedPractices.length === 0 ||
        selectedPractices.includes(associate.practiceName);

      const subPracticeMatch =
        selectedSubPractices.length === 0 ||
        selectedSubPractices.includes(associate.subPracticeName);

      const statusMatch =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(associate.status);

      return practiceMatch && subPracticeMatch && statusMatch;
    }).length;
  }, [
    associates,
    selectedPractices,
    selectedSubPractices,
    selectedStatuses,
  ]);

  const selectedFilterCount =
    selectedPractices.length +
    selectedSubPractices.length +
    selectedStatuses.length;

  const clearFilters = () => {
    setSelectedPractices([]);
    setSelectedSubPractices([]);
    setSelectedStatuses([]);
    setError("");
  };

  const handleDownload = async () => {
    if (downloading) {
      return;
    }

    if (filteredCount === 0) {
      setError("No associates match the selected filters.");
      return;
    }

    setDownloading(true);
    setError("");

    try {
      await downloadAssociatesExcel({
        practices: selectedPractices,
        subPractices: selectedSubPractices,
        statuses: selectedStatuses,
      });

      onOpenChange(false);
    } catch (err) {
      console.error("Failed to download associates:", err);

      setError(err?.message || "Failed to download associates.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="import-dialog flex max-h-[min(92vh,760px)] max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl"
      >
        {/* Header */}
        <div className="import-hero shrink-0">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 z-20 rounded-xl border border-white/25 bg-white/10 p-2 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-white/20"
            aria-label="Close download dialog"
          >
            <X className="h-4 w-4" />
          </button>

          <DialogHeader className="relative z-10 pr-10 text-left">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-100 backdrop-blur-sm">
              <FileSpreadsheet className="h-3 w-3" />
              Export Associates
            </p>

            <DialogTitle className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Download Associates
            </DialogTitle>

            <DialogDescription className="max-w-2xl text-sm leading-6 text-blue-100/90">
              Choose the filters you want to apply and download the matching
              associates as an Excel file.
            </DialogDescription>
          </DialogHeader>

          {/* Step Indicator */}
          <div className="relative z-10 mt-5">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/35 bg-white/20 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-indigo-700">
                  1
                </span>

                <FileSpreadsheet className="hidden h-3.5 w-3.5 sm:block" />

                <span>Filter</span>
              </div>

              <span className="text-white/35">→</span>

              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-blue-100/70">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px] text-blue-100">
                  2
                </span>

                <Download className="hidden h-3.5 w-3.5 sm:block" />

                <span>Download</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-gradient-to-b from-indigo-50/30 via-slate-50/50 to-white px-6 py-5">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/30">
                  <Loader2 className="h-7 w-7 animate-spin" />
                </div>

                <p className="text-sm font-semibold text-slate-800">
                  Loading associates...
                </p>

                <p className="text-xs text-slate-500">
                  Preparing available filters
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Filter Panel */}
              <section className="import-panel">
                <span className="import-panel-accent" aria-hidden="true" />

                <div className="relative space-y-5 pl-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <span className="import-step-badge">1</span>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          Select filters
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Select one or more values. Leave a filter empty to
                          include all values.
                        </p>
                      </div>
                    </div>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-600 shadow-sm">
                      <Table2 className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="space-y-4">
                    <FilterDropdown
                      title="Practice"
                      placeholder="Select practice"
                      values={practices}
                      selectedValues={selectedPractices}
                      onSelect={(event) =>
                        addValue(
                          event,
                          selectedPractices,
                          setSelectedPractices
                        )
                      }
                      onRemove={(value) =>
                        removeValue(
                          value,
                          selectedPractices,
                          setSelectedPractices
                        )
                      }
                    />

                    <FilterDropdown
                      title="Sub Practice"
                      placeholder="Select sub practice"
                      values={subPractices}
                      selectedValues={selectedSubPractices}
                      onSelect={(event) =>
                        addValue(
                          event,
                          selectedSubPractices,
                          setSelectedSubPractices
                        )
                      }
                      onRemove={(value) =>
                        removeValue(
                          value,
                          selectedSubPractices,
                          setSelectedSubPractices
                        )
                      }
                    />

                    <FilterDropdown
                      title="Status"
                      placeholder="Select status"
                      values={statuses}
                      selectedValues={selectedStatuses}
                      onSelect={(event) =>
                        addValue(
                          event,
                          selectedStatuses,
                          setSelectedStatuses
                        )
                      }
                      onRemove={(value) =>
                        removeValue(
                          value,
                          selectedStatuses,
                          setSelectedStatuses
                        )
                      }
                    />
                  </div>
                </div>
              </section>

              {/* Statistics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="import-stat-card import-stat-info">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">
                      Total Associates
                    </p>

                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 shadow-sm">
                      <Rows3 className="h-4 w-4 opacity-70" />
                    </span>
                  </div>

                  <p className="mt-2 text-3xl font-bold tabular-nums">
                    {associates.length}
                  </p>
                </div>

                <div className="import-stat-card import-stat-success">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">
                      Matching
                    </p>

                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 shadow-sm">
                      <CheckCircle2 className="h-4 w-4 opacity-70" />
                    </span>
                  </div>

                  <p className="mt-2 text-3xl font-bold tabular-nums">
                    {filteredCount}
                  </p>
                </div>

                <div className="import-stat-card">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Selected Filters
                    </p>

                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-sm">
                      <Table2 className="h-4 w-4 text-indigo-600" />
                    </span>
                  </div>

                  <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900">
                    {selectedFilterCount}
                  </p>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="alert-error flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Export Information */}
              <section className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/80 p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
                    <Download className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Ready to export
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {filteredCount > 0
                        ? `${filteredCount} associate${
                            filteredCount === 1 ? "" : "s"
                          } will be included in the Excel file.`
                        : "No associates match the selected filters."}
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="shrink-0 border-t border-slate-200/80 bg-gradient-to-r from-white via-slate-50/80 to-indigo-50/30 px-6 py-4 sm:justify-between">
          <p className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-500" />
            Exported data will be downloaded as an Excel spreadsheet.
          </p>

          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl border-slate-200 bg-white/90"
              onClick={clearFilters}
              disabled={loading || downloading}
            >
              Clear Filters
            </Button>

            <Button
              type="button"
              variant="outline"
              className="rounded-xl border-slate-200 bg-white/90"
              onClick={() => onOpenChange(false)}
              disabled={downloading}
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={
                loading ||
                downloading ||
                filteredCount === 0
              }
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-indigo-500/20 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
              onClick={handleDownload}
            >
              {downloading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download {filteredCount} Associate
                  {filteredCount === 1 ? "" : "s"}
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FilterDropdown({
  title,
  placeholder,
  values,
  selectedValues,
  onSelect,
  onRemove,
}) {
  const availableValues = values.filter(
    (value) => !selectedValues.includes(value)
  );

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
        {title}
      </label>

      <div className="min-h-[48px] rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100">
        <div className="flex flex-wrap items-center gap-2">
          {selectedValues.map((value) => (
            <span
              key={value}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700"
            >
              {value}

              <button
                type="button"
                onClick={() => onRemove(value)}
                className="rounded-md p-0.5 text-indigo-400 transition hover:bg-indigo-100 hover:text-indigo-700"
                aria-label={`Remove ${value}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}

          {availableValues.length > 0 ? (
            <div className="relative min-w-[180px] flex-1">
              <select
                defaultValue=""
                onChange={onSelect}
                className="h-8 w-full cursor-pointer appearance-none rounded-lg bg-transparent px-2 pr-8 text-sm text-slate-600 outline-none"
              >
                <option value="" disabled>
                  {placeholder}
                </option>

                {availableValues.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          ) : selectedValues.length === 0 ? (
            <span className="px-2 text-sm text-slate-400">
              No values available
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default DownloadAssociatesDialog;