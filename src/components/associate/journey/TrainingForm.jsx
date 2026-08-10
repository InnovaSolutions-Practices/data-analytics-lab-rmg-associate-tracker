import { useEffect, useMemo, useState } from "react";

import FormField from "@/components/common/FormField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const normalizeDate = (date) => {
  if (!date) {
    return "";
  }

  return String(date).split("T")[0];
};

const normalizeStatus = (status) => {
  if (!status) {
    return "not_started";
  }

  const normalizedStatus = String(status)
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "_");

  // Backward compatibility
  if (normalizedStatus === "progress") {
    return "in_progress";
  }

  const validStatuses = [
    "not_started",
    "in_progress",
    "completed",
  ];

  return validStatuses.includes(normalizedStatus)
    ? normalizedStatus
    : "not_started";
};

const getInitialForm = () => ({
  title: "",
  assignedBy: "",
  status: "not_started",
  startDate: getTodayDate(),
  completionDate: "",
  currentDescription: "",
  additionalDescription: "",
});

export default function TrainingForm({
  item,
  mode,
  onChange,
}) {
  const [form, setForm] = useState(getInitialForm);

  useEffect(() => {
    if (mode === "edit" && item) {
      const normalizedStatus = normalizeStatus(
        item.status,
      );

      setForm({
        title: item.title ?? "",
        assignedBy: item.assignedBy ?? "",
        status: normalizedStatus,

        startDate:
          normalizeDate(
            item.startDate ?? item.createdDate,
          ) || getTodayDate(),

        completionDate:
          normalizedStatus === "completed"
            ? normalizeDate(
              item.completionDate ?? item.date,
            ) || getTodayDate()
            : "",

        currentDescription: item.description ?? "",
        additionalDescription: "",
      });

      return;
    }

    setForm(getInitialForm());
  }, [mode, item]);

  const finalDescription = useMemo(() => {
    const currentDescription =
      form.currentDescription.trim();

    const additionalDescription =
      form.additionalDescription.trim();

    if (!currentDescription) {
      return additionalDescription;
    }

    if (!additionalDescription) {
      return currentDescription;
    }

    return `${currentDescription}\n\n${additionalDescription}`;
  }, [
    form.currentDescription,
    form.additionalDescription,
  ]);

  useEffect(() => {
    onChange?.({
      title: form.title,
      assignedBy: form.assignedBy,
      status: form.status,
      startDate: form.startDate,
      completionDate: form.completionDate,
      date: form.completionDate,
      description: finalDescription,
    });
  }, [
    form.title,
    form.assignedBy,
    form.status,
    form.startDate,
    form.completionDate,
    finalDescription,
    onChange,
  ]);

  const updateField = (field, value) => {
    setForm((previousForm) => ({
      ...previousForm,
      [field]: value,
    }));
  };

  const handleStatusChange = (status) => {
    setForm((previousForm) => ({
      ...previousForm,
      status,
      completionDate:
        status === "completed"
          ? previousForm.completionDate ||
          getTodayDate()
          : "",
    }));
  };

  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Training Details
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Maintain the associate&apos;s training and
            certification history.
          </p>
        </div>

        <FormField label="Training Name" required>
          <Input
            value={form.title}
            placeholder="Ex: AWS Certified Developer Associate"
            onChange={(event) =>
              updateField(
                "title",
                event.target.value,
              )
            }
          />
        </FormField>

        <FormField label="Assigned By" required>
          <Input
            value={form.assignedBy}
            placeholder="Ex: RMG Team"
            onChange={(event) =>
              updateField(
                "assignedBy",
                event.target.value,
              )
            }
          />
        </FormField>

        <FormField label="Status" required>
          <Select
            value={form.status}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger className="h-11 w-full border-slate-300 bg-white text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>

            <SelectContent
              position="popper"
              sideOffset={6}
              className="z-[100] min-w-[var(--radix-select-trigger-width)] rounded-lg border border-slate-200 bg-white p-1.5 text-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.16)]"
            >
              <SelectItem value="not_started">
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-400 ring-4 ring-slate-100" />
                  <span>Not Started</span>
                </span>
              </SelectItem>

              <SelectItem value="in_progress">
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500 ring-4 ring-blue-100" />
                  <span>In Progress</span>
                </span>
              </SelectItem>

              <SelectItem value="completed">
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                  <span>Completed</span>
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Start Date"
            required
            description="Automatically set when the training is added."
          >
            <Input
              type="date"
              value={form.startDate}
              disabled
              readOnly
              className="h-11 border-slate-300 bg-slate-50 text-slate-700 disabled:cursor-not-allowed disabled:opacity-100"
            />
          </FormField>

          <FormField
            label="Completion Date"
            description={
              form.status === "completed"
                ? "Automatically set when the training is completed."
                : "Available after selecting Completed."
            }
          >
            <Input
              type="date"
              value={form.completionDate}
              disabled
              readOnly
              placeholder="Not completed"
              className="h-11 border-slate-300 bg-slate-50 text-slate-700 disabled:cursor-not-allowed disabled:opacity-100"
            />
          </FormField>
        </div>
      </section>

      {/* ================= ADDITIONAL INFORMATION ================= */}

      <section className="space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Additional Information
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Existing information cannot be modified. New
            information will be appended to the existing
            description.
          </p>
        </div>

        {mode === "edit" &&
          form.currentDescription && (
            <FormField
              label="Current Description"
              description="This information is read-only and cannot be modified."
            >
              <Textarea
                rows={5}
                value={form.currentDescription}
                readOnly
                aria-readonly="true"
                className="resize-none cursor-not-allowed border-slate-200 bg-slate-100 text-slate-700 focus-visible:ring-0"
              />
            </FormField>
          )}

        <FormField
          label={
            mode === "edit"
              ? "Add Description"
              : "Description"
          }
          description={
            mode === "edit"
              ? "This text will be appended to the current description."
              : "Visible to RMG managers."
          }
        >
          <Textarea
            rows={5}
            value={form.additionalDescription}
            placeholder={
              mode === "edit"
                ? "Enter additional training remarks or updates..."
                : "Enter training remarks or certification details..."
            }
            className="resize-none border-slate-300 focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
            onChange={(event) =>
              updateField(
                "additionalDescription",
                event.target.value,
              )
            }
          />
        </FormField>
      </section>
    </div>
  );
}