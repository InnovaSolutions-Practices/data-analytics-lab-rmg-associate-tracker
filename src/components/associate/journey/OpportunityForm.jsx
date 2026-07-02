import { useEffect, useState } from "react";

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

export default function OpportunityForm({
  item,
  mode,
  onChange,
}) {
  const [form, setForm] = useState({
    title: "",
    stage: "",
    status: "",
    date: "",
    description: "",
  });

  useEffect(() => {
    if (mode === "edit" && item) {
      setForm({
        title: item.title || "",
        stage: item.badges?.[0] || item.stage || "",
        status: item.status || "",
        date: item.date || "",
        description: item.description || "",
      });
    } else {
      setForm({
        title: "",
        stage: "",
        status: "",
        date: "",
        description: "",
      });
    }
  }, [item, mode]);

  useEffect(() => {
    onChange?.(form);
  }, [form, onChange]);

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-8">

      {/* ================= BASIC INFORMATION ================= */}

      <section className="space-y-5">

        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Opportunity Details
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Record the customer's opportunity information.
          </p>
        </div>

        <FormField
          label="Opportunity Name"
          required
        >
          <Input
            placeholder="Ex: Franklin Covey"
            value={form.title}
            onChange={(e) =>
              updateField("title", e.target.value)
            }
          />
        </FormField>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          <FormField
            label="Stage"
            required
          >
            <Input
              placeholder="Ex: Customer Evaluation"
              value={form.stage}
              onChange={(e) =>
                updateField("stage", e.target.value)
              }
            />
          </FormField>

          <FormField
            label="Status"
            required
          >
            <Select
              value={form.status}
              onValueChange={(value) =>
                updateField("status", value)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="submitted">
                  Submitted
                </SelectItem>

                <SelectItem value="progress">
                  In Progress
                </SelectItem>

                <SelectItem value="completed">
                  Completed
                </SelectItem>

                <SelectItem value="rejected">
                  Rejected
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

        </div>

        <FormField
          label="Opportunity Date"
          required
        >
          <Input
            type="date"
            value={form.date}
            onChange={(e) =>
              updateField("date", e.target.value)
            }
          />
        </FormField>

      </section>

      {/* ================= NOTES ================= */}

      <section className="space-y-5">

        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Additional Information
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Add remarks or important updates about this opportunity.
          </p>
        </div>

        <FormField
          label="Description"
          description="Visible to RMG managers."
        >
          <Textarea
            rows={6}
            placeholder="Enter remarks..."
            value={form.description}
            onChange={(e) =>
              updateField("description", e.target.value)
            }
            className="resize-none"
          />
        </FormField>

      </section>

    </div>
  );
}