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

export default function TrainingForm({
  item,
  mode,
  onChange,
}) {
  const [form, setForm] = useState({
    title: "",
    status: "",
    date: "",
    assignedBy: "",
    description: "",
  });

  useEffect(() => {
    if (mode === "edit" && item) {
      setForm({
        title: item.title || "",
        status: item.status || "",
        date: item.date || "",
        assignedBy: item.assignedBy || "",
        description: item.description || "",
      });
    } else {
      setForm({
        title: "",
        status: "",
        date: "",
        assignedBy: "",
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

      {/* ================= TRAINING DETAILS ================= */}

      <section className="space-y-5">

        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Training Details
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Maintain the associate's training and certification history.
          </p>
        </div>

        <FormField
          label="Training Name"
          required
        >
          <Input
            placeholder="Ex: AWS Certified Developer Associate"
            value={form.title}
            onChange={(e) =>
              updateField("title", e.target.value)
            }
          />
        </FormField>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          <FormField
            label="Assigned By"
            required
          >
            <Input
              placeholder="Ex: RMG Team"
              value={form.assignedBy}
              onChange={(e) =>
                updateField("assignedBy", e.target.value)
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
                <SelectItem value="pending">
                  Pending
                </SelectItem>

                <SelectItem value="progress">
                  In Progress
                </SelectItem>

                <SelectItem value="completed">
                  Completed
                </SelectItem>

                <SelectItem value="expired">
                  Expired
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

        </div>

        <FormField
          label="Completion Date"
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
            Add remarks or certification details.
          </p>
        </div>

        <FormField
          label="Description"
          description="Visible to RMG managers."
        >
          <Textarea
            rows={6}
            placeholder="Enter additional notes..."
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