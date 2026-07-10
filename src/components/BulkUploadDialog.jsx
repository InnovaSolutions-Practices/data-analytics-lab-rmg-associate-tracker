import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  Download,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Rows3,
  ShieldCheck,
  Sparkles,
  Table2,
  X,
} from "lucide-react";

import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { bulkCreateAssociates } from "@/lib/associatesApi";
import {
  ALLOWED_STAGES,
  ALLOWED_STATUSES,
} from "@/lib/bulkAssociateSchema";
import {
  downloadAssociateTemplate,
  parseAssociateExcel,
  RMG_TEMPLATE_HEADERS,
} from "@/lib/excelImport";

const REQUIRED_COLUMNS = ["Emp ID", "Name", "Type/Status"];

const STEPS = [
  { id: 1, label: "Template", icon: Download },
  { id: 2, label: "Upload", icon: CloudUpload },
  { id: 3, label: "Review", icon: Table2 },
  { id: 4, label: "Import", icon: ShieldCheck },
];

function formatFileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getActiveStep({ file, parsed, importSuccess, isParsing }) {
  if (importSuccess) return 4;
  if (parsed) return 3;
  if (file || isParsing) return 2;
  return 1;
}

function StepIndicator({ activeStep }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 sm:gap-3">
      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const isComplete = activeStep > step.id;
        const isActive = activeStep === step.id;

        return (
          <li key={step.id} className="flex items-center gap-2 sm:gap-3">
            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                isComplete
                  ? "border-emerald-300/40 bg-emerald-400/20 text-white"
                  : isActive
                    ? "border-white/35 bg-white/20 text-white shadow-sm"
                    : "border-white/15 bg-white/5 text-blue-100/70"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                  isComplete
                    ? "bg-emerald-400 text-white"
                    : isActive
                      ? "bg-white text-indigo-700"
                      : "bg-white/10 text-blue-100"
                }`}
              >
                {isComplete ? <CheckCircle2 className="h-3.5 w-3.5" /> : step.id}
              </span>
              <Icon className="hidden h-3.5 w-3.5 sm:block" />
              <span>{step.label}</span>
            </div>

            {index < STEPS.length - 1 && (
              <ArrowRight className="hidden h-3.5 w-3.5 text-white/35 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function StatCard({ label, value, tone, icon: Icon }) {
  const toneClass = {
    success: "import-stat-success",
    danger: "import-stat-danger",
    info: "import-stat-info",
  }[tone];

  return (
    <div className={`import-stat-card ${toneClass}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">
          {label}
        </p>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 shadow-sm">
            <Icon className="h-4 w-4 opacity-70" />
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

const SectionPanel = forwardRef(function SectionPanel(
  { step, title, description, icon: Icon, children, className = "" },
  ref
) {
  return (
    <section ref={ref} className={`import-panel ${className}`}>
      <span className="import-panel-accent" aria-hidden="true" />
      <div className="relative space-y-4 pl-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3">
            {step && <span className="import-step-badge">{step}</span>}
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
              {description && (
                <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
              )}
            </div>
          </div>
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-600 shadow-sm">
              <Icon className="h-4 w-4" />
            </span>
          )}
        </div>
        {children}
      </div>
    </section>
  );
});

function formatImportError(error) {
  const message = error?.message || "Failed to import associates.";

  if (message.includes("check_status")) {
    return (
      "Supabase rejected a Type/Status value. Run sql/update_status_constraint.sql " +
      "in Supabase SQL Editor (fix typos: use CHECK not CHFCK, and check_status not check_statuss), " +
      "then try Import again."
    );
  }

  return message;
}

function BulkUploadDialog({ open, onOpenChange, onSuccess }) {
  const fileInputRef = useRef(null);
  const reviewRef = useRef(null);
  const [file, setFile] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [parseError, setParseError] = useState("");
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const [importedCount, setImportedCount] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showSetup, setShowSetup] = useState(true);

  const activeStep = getActiveStep({ file, parsed, importSuccess, isParsing });
  const previewRows = parsed?.validRows.slice(0, 5) ?? [];
  const optionalColumns = RMG_TEMPLATE_HEADERS.filter(
    (col) => !REQUIRED_COLUMNS.includes(col)
  );
  const isReviewMode = Boolean(parsed) && !importSuccess;

  useEffect(() => {
    if (!parsed || importSuccess) return;

    setShowSetup(false);
    requestAnimationFrame(() => {
      reviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [parsed, importSuccess]);

  function resetState() {
    setFile(null);
    setParsed(null);
    setParseError("");
    setImportError("");
    setImportSuccess("");
    setImportedCount(0);
    setIsParsing(false);
    setIsImporting(false);
    setIsDragging(false);
    setShowSetup(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleOpenChange(nextOpen) {
    if (!nextOpen) {
      resetState();
    }
    onOpenChange(nextOpen);
  }

  const processFile = useCallback(async (selectedFile) => {
    if (!selectedFile) return;

    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    if (!["xlsx", "xls"].includes(extension ?? "")) {
      setParseError("Please upload a valid Excel file (.xlsx or .xls).");
      return;
    }

    setFile(selectedFile);
    setParseError("");
    setImportError("");
    setImportSuccess("");
    setImportedCount(0);
    setIsParsing(true);

    try {
      const result = await parseAssociateExcel(selectedFile);
      setParsed(result);
    } catch (err) {
      setParsed(null);
      setParseError(err.message || "Failed to read the Excel file.");
    } finally {
      setIsParsing(false);
    }
  }, []);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];
    processFile(selectedFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    processFile(event.dataTransfer.files?.[0]);
  }

  async function handleImport() {
    if (!parsed?.validRows.length) return;

    setIsImporting(true);
    setImportError("");
    setImportSuccess("");

    try {
      const imported = await bulkCreateAssociates(parsed.validRows);
      const count = imported.length;
      setImportedCount(count);
      setImportSuccess(
        `Successfully imported ${count} associate${count === 1 ? "" : "s"}.`
      );
      onSuccess?.();
    } catch (err) {
      setImportError(formatImportError(err));
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="import-dialog flex max-h-[min(92vh,900px)] max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl"
      >
        <div className="import-hero shrink-0">
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="absolute right-4 top-4 z-20 rounded-xl border border-white/25 bg-white/10 p-2 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-white/20"
            aria-label="Close import dialog"
          >
            <X className="h-4 w-4" />
          </button>

          <DialogHeader className="relative z-10 pr-10 text-left">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-100 backdrop-blur-sm">
              <Sparkles className="h-3 w-3" />
              Bulk Onboarding
            </p>
            <DialogTitle className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Import Associates from Excel
            </DialogTitle>
            <DialogDescription className="max-w-2xl text-sm leading-6 text-blue-100/90">
              Download the template, fill in associate details, and upload to add
              or update records in one go.
            </DialogDescription>
          </DialogHeader>

          <div className="relative z-10 mt-5">
            <StepIndicator activeStep={activeStep} />
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-gradient-to-b from-indigo-50/30 via-slate-50/50 to-white px-6 py-5">
          {importSuccess ? (
            <div className="import-success-card">
              <div className="import-success-icon import-float-icon mx-auto">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h3 className="relative text-2xl font-bold text-slate-900">
                Import complete
              </h3>
              <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                <span className="font-bold text-emerald-700">{importedCount}</span>{" "}
                associate{importedCount === 1 ? "" : "s"} saved to Supabase. The
                dashboard has been refreshed.
              </p>
              <div className="relative mt-8 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl border-slate-200 bg-white/80"
                  onClick={resetState}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Import another file
                </Button>
                <Button
                  type="button"
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-indigo-500/25 hover:from-blue-700 hover:to-indigo-700"
                  onClick={() => handleOpenChange(false)}
                >
                  Back to dashboard
                </Button>
              </div>
            </div>
          ) : (
            <>
              {isReviewMode && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 to-teal-50/70 px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
                      <FileSpreadsheet className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{file?.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(file?.size)} · {parsed.validRows.length} ready to import
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg bg-white/80"
                      onClick={() => setShowSetup((value) => !value)}
                    >
                      {showSetup ? "Hide setup" : "Show setup"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg bg-white/80"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Change file
                    </Button>
                  </div>
                </div>
              )}

              {showSetup && (
                <>
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                    <SectionPanel
                      step="1"
                      title="Start with the template"
                      description="Use the official column headers so your file maps cleanly to the associate registry."
                      icon={FileSpreadsheet}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        className="import-template-btn"
                        onClick={downloadAssociateTemplate}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download Excel Template
                      </Button>
                    </SectionPanel>

                    <SectionPanel
                      title="Column guide"
                      description="Required fields are marked. All other columns are optional."
                      icon={Table2}
                    >
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {REQUIRED_COLUMNS.map((column) => (
                          <span key={column} className="import-chip-required">
                            {column}
                            <span className="ml-1 text-red-500">*</span>
                          </span>
                        ))}
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {optionalColumns.map((column) => (
                          <span key={column} className="import-chip-optional">
                            {column}
                          </span>
                        ))}
                      </div>
                    </SectionPanel>
                  </div>

                  {!isReviewMode && (
                    <SectionPanel
                      step="2"
                      title="Upload your spreadsheet"
                      description="Drag and drop an .xlsx or .xls file, or browse from your computer."
                      icon={CloudUpload}
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(event) => {
                          event.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={`import-dropzone ${
                          isDragging
                            ? "import-dropzone-drag"
                            : file
                              ? "import-dropzone-ready"
                              : "import-dropzone-idle"
                        }`}
                      >
                        <span className="import-dropzone-grid" aria-hidden="true" />

                        {isParsing ? (
                          <>
                            <Loader2 className="relative z-10 h-10 w-10 animate-spin text-indigo-600" />
                            <p className="relative z-10 mt-4 text-sm font-semibold text-slate-800">
                              Reading and validating rows...
                            </p>
                            <p className="relative z-10 mt-1 text-xs text-slate-500">
                              {file?.name}
                            </p>
                            <div className="relative z-10 mt-4 w-full max-w-xs">
                              <div className="import-progress-track">
                                <div className="import-progress-bar" />
                              </div>
                            </div>
                          </>
                        ) : file ? (
                          <>
                            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
                              <FileSpreadsheet className="h-7 w-7" />
                            </div>
                            <p className="relative z-10 mt-4 text-sm font-semibold text-slate-900">
                              {file.name}
                            </p>
                            <p className="relative z-10 mt-1 text-xs text-slate-500">
                              {formatFileSize(file.size)} · Click or drop to replace
                            </p>
                          </>
                        ) : (
                          <>
                            <div className="import-float-icon relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/30">
                              <CloudUpload className="h-7 w-7" />
                            </div>
                            <p className="relative z-10 mt-4 text-sm font-semibold text-slate-900">
                              Drop your Excel file here
                            </p>
                            <p className="relative z-10 mt-1 text-xs text-slate-500">
                              or click to browse · .xlsx, .xls
                            </p>
                          </>
                        )}
                      </div>
                    </SectionPanel>
                  )}

                  <div className="grid gap-4 lg:grid-cols-2">
                    <SectionPanel title="Allowed Type/Status values">
                      <div className="flex flex-wrap gap-2">
                        {ALLOWED_STATUSES.map((status) => (
                          <StatusBadge key={status} status={status} />
                        ))}
                      </div>
                    </SectionPanel>

                    <SectionPanel title="Optional opportunity stages (legacy template)">
                      <div className="flex flex-wrap gap-1.5">
                        {ALLOWED_STAGES.map((stage) => (
                          <span key={stage} className="import-stage-chip">
                            {stage}
                          </span>
                        ))}
                      </div>
                    </SectionPanel>
                  </div>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFileChange}
              />

              {parseError && (
                <div className="alert-error flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{parseError}</p>
                </div>
              )}

              {parsed && (
                <SectionPanel
                  ref={reviewRef}
                  step="3"
                  title="Review before import"
                  description="Fix validation errors in Excel, then re-upload if needed."
                  icon={Rows3}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <StatCard
                      label="Valid rows"
                      value={parsed.validRows.length}
                      tone="success"
                      icon={CheckCircle2}
                    />
                    <StatCard
                      label="Errors"
                      value={parsed.errors.length}
                      tone="danger"
                      icon={AlertCircle}
                    />
                    <StatCard
                      label="Total parsed"
                      value={parsed.validRows.length + parsed.errors.length}
                      tone="info"
                      icon={Table2}
                    />
                  </div>

                  {parsed.errors.length > 0 && (
                    <div className="rounded-2xl border border-red-200/90 bg-gradient-to-br from-red-50/90 to-rose-50/70 p-4 shadow-sm">
                      <p className="flex items-center gap-2 text-sm font-semibold text-red-800">
                        <AlertCircle className="h-4 w-4" />
                        Rows that need attention
                      </p>
                      <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
                        {parsed.errors.map((error) => (
                          <div
                            key={`${error.rowNumber}-${error.empId}`}
                            className="rounded-xl border border-red-100 bg-white/90 px-3 py-2.5 text-sm text-red-700 shadow-sm"
                          >
                            <p className="font-semibold">
                              Row {error.rowNumber} · {error.empId} · {error.name}
                            </p>
                            <ul className="mt-1.5 space-y-0.5 text-xs leading-5">
                              {error.messages.map((message) => (
                                <li key={message} className="flex gap-2">
                                  <span className="text-red-400">•</span>
                                  <span>{message}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewRows.length > 0 && (
                    <div>
                      <p className="mb-3 text-sm font-semibold text-slate-700">
                        Preview · first {previewRows.length} valid row
                        {previewRows.length === 1 ? "" : "s"}
                      </p>
                      <div className="overflow-hidden rounded-2xl border border-slate-200/90 shadow-[0_4px_20px_-10px_rgba(30,64,175,0.2)]">
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-left text-sm">
                            <thead className="table-header-gradient text-xs uppercase tracking-wide text-white">
                              <tr>
                                <th className="px-4 py-3 font-semibold">Emp ID</th>
                                <th className="px-4 py-3 font-semibold">Name</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 font-semibold">Skills</th>
                                <th className="px-4 py-3 font-semibold">Opportunity</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white">
                              {previewRows.map((row, index) => (
                                <tr
                                  key={row.mapped.empId}
                                  className={`border-t border-slate-100 transition-colors hover:bg-indigo-50/50 ${
                                    index % 2 === 1 ? "bg-slate-50/40" : ""
                                  }`}
                                >
                                  <td className="px-4 py-3 font-semibold text-slate-900">
                                    {row.mapped.empId}
                                  </td>
                                  <td className="px-4 py-3 text-slate-700">
                                    {row.mapped.name}
                                  </td>
                                  <td className="px-4 py-3">
                                    <StatusBadge status={row.mapped.status} />
                                  </td>
                                  <td className="max-w-[180px] truncate px-4 py-3 text-slate-600">
                                    {row.mapped.skills || "—"}
                                  </td>
                                  <td className="max-w-[180px] truncate px-4 py-3 text-slate-600">
                                    {row.mapped.opportunity || "—"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </SectionPanel>
              )}

              {importError && (
                <div className="alert-error flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{importError}</p>
                </div>
              )}
            </>
          )}
        </div>

        {!importSuccess && (
          <DialogFooter className="shrink-0 border-t border-slate-200/80 bg-gradient-to-r from-white via-slate-50/80 to-indigo-50/30 px-6 py-4 sm:justify-between">
            <p className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
              Existing Employee IDs will be updated instead of duplicated.
            </p>

            <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border-slate-200 bg-white/90"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={
                  !parsed?.validRows.length || isImporting || isParsing
                }
                className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-indigo-500/20 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
                onClick={handleImport}
              >
                {isImporting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Import {parsed?.validRows.length ?? 0} associate
                    {parsed?.validRows.length === 1 ? "" : "s"}
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default BulkUploadDialog;
