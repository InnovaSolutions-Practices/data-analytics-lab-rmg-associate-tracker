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

const normalizeStatus = (status) => {
  if (!status) {
    return "customer_evaluation";
  }

  const normalizedStatus = String(status)
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "_");

  const validStatuses = [
    "customer_evaluation",
    "selected",
    "rejected",
  ];

  return validStatuses.includes(normalizedStatus)
    ? normalizedStatus
    : "customer_evaluation";
};

const getInitialForm = () => ({
  title: "",
  status: "customer_evaluation",
  date: getTodayDate(),
  currentDescription: "",
  additionalDescription: "",
});

export default function OpportunityForm({
  item,
  mode,
  onChange,
}) {
  const [form, setForm] = useState(getInitialForm);

  useEffect(() => {
    if (mode === "edit" && item) {
      setForm({
        title: item.title ?? "",
        status: normalizeStatus(item.status),
        date: item.date ?? getTodayDate(),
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
      status: form.status,
      date: form.date,
      description: finalDescription,
    });
  }, [
    form.title,
    form.status,
    form.date,
    finalDescription,
    onChange,
  ]);

  const updateField = (field, value) => {
    setForm((previousForm) => ({
      ...previousForm,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-8">
      {/* ================= OPPORTUNITY DETAILS ================= */}

      <section className="space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Opportunity Details
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Record the customer&apos;s opportunity information.
          </p>
        </div>

        <FormField label="Opportunity Name" required>
          <Input
            value={form.title}
            placeholder="Enter opportunity name"
            onChange={(event) =>
              updateField("title", event.target.value)
            }
          />
        </FormField>

        <FormField label="Status" required>
          <Select
            value={form.status}
            onValueChange={(value) =>
              updateField("status", value)
            }
          >
            <SelectTrigger className="h-11 w-full border-slate-300 bg-white text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
              <SelectValue placeholder="Select opportunity status" />
            </SelectTrigger>

            <SelectContent
              position="popper"
              sideOffset={6}
              className="z-[100] min-w-[var(--radix-select-trigger-width)] rounded-lg border border-slate-200 bg-white p-1.5 text-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.16)]"
            >
              <SelectItem
                value="customer_evaluation"
                className="my-0.5 cursor-pointer rounded-md py-2.5 pl-8 pr-3 text-sm font-medium focus:bg-amber-50 focus:text-amber-900 data-[state=checked]:bg-amber-50 data-[state=checked]:text-amber-900"
              >
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500 ring-4 ring-amber-100" />
                  <span>Customer Evaluation</span>
                </span>
              </SelectItem>

              <SelectItem
                value="selected"
                className="my-0.5 cursor-pointer rounded-md py-2.5 pl-8 pr-3 text-sm font-medium focus:bg-emerald-50 focus:text-emerald-900 data-[state=checked]:bg-emerald-50 data-[state=checked]:text-emerald-900"
              >
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                  <span>Selected</span>
                </span>
              </SelectItem>

              <SelectItem
                value="rejected"
                className="my-0.5 cursor-pointer rounded-md py-2.5 pl-8 pr-3 text-sm font-medium focus:bg-red-50 focus:text-red-900 data-[state=checked]:bg-red-50 data-[state=checked]:text-red-900"
              >
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500 ring-4 ring-red-100" />
                  <span>Rejected</span>
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Opportunity Date" required>
          <Input
            type="date"
            value={form.date}
            disabled
            readOnly
            className="h-11 border-slate-300 bg-slate-50 text-slate-700 disabled:cursor-not-allowed disabled:opacity-100"
          />
        </FormField>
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
              description="This information is read-only."
            >
              <Textarea
                rows={5}
                value={form.currentDescription}
                disabled
                readOnly
                className="resize-none border-slate-200 bg-slate-100 text-slate-700 disabled:cursor-not-allowed disabled:opacity-100"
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
                ? "Enter additional remarks or updates..."
                : "Enter remarks, comments, or additional details..."
            }
            className="resize-none border-slate-300 focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
            onChange={(event) =>
              updateField(
                "additionalDescription",
                event.target.value
              )
            }
          />
        </FormField>
      </section>
    </div>
  );
}