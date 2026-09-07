import { useEffect } from "react";
import { useWatch } from "react-hook-form";

import SectionCard from "./SectionCard";
import DaysOnBench from "./DaysOnBench";

import {
  DateField,
  SelectField,
  TextField,
  TextareaField,
} from "@/components/common/form";

import { Label } from "@/components/ui/label";
import { getTodayISO, isRifStatus } from "@/lib/associateMappers";

function StatusSection({ form }) {
  const status = useWatch({
    control: form.control,
    name: "status",
  });
  const allocationDate = useWatch({
    control: form.control,
    name: "allocationDate",
  });

  const showLwd = isRifStatus(status);
  const showAllocationDate = status === "Proposed";

  useEffect(() => {
    if (status === "Proposed" && !form.getValues("allocationDate")) {
      form.setValue("allocationDate", getTodayISO(), { shouldDirty: true });
    }
  }, [status, form]);

  return (
    <SectionCard
      title="Status & Skills"
      subtitle="Availability and technical profile"
      color="bg-orange-500"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <SelectField
          form={form}
          name="status"
          label="Status"
          required
          placeholder="Select Status"
          options={[
            { value: "Available", label: "Available" },
            { value: "Proposed", label: "Proposed" },
            { value: "Inactive", label: "Inactive" },
            { value: "RIF Initiated", label: "RIF Initiated" },
            { value: "RIF", label: "RIF" },
          ]}
        />

        <TextField
          form={form}
          name="grade"
          label="Grade"
          placeholder="L3B"
          required
        />

        <DateField
          form={form}
          name="benchStartDate"
          label="Bench Start Date"
          required
        />

        {showAllocationDate && (
          <div className="space-y-2">
            <Label>Allocation Date</Label>
            <div className="flex h-11 items-center rounded-md border border-violet-200 bg-violet-50/80 px-4 text-sm font-medium text-violet-900">
              {allocationDate || getTodayISO()}
            </div>
            <p className="text-xs text-slate-500">
              Auto-set to today when status is Proposed.
            </p>
          </div>
        )}

        {showLwd && (
          <DateField
            form={form}
            name="lwdDate"
            label="LWD / Rolloff Date"
            required
          />
        )}

        <div className="space-y-2">
          <Label>Days on Bench</Label>
          <DaysOnBench form={form} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <TextField
          form={form}
          name="primarySkill"
          label="Primary Skill"
          placeholder="Snowflake"
        />

        <TextField
          form={form}
          name="secondarySkill"
          label="Secondary Skill"
          placeholder="Kafka"
        />
      </div>

      <div className="mt-6">
        <TextareaField
          form={form}
          name="skills"
          label="Skills & Tech Stack"
          placeholder="SQL, Snowflake, Kafka, Python..."
          rows={5}
          required
        />
      </div>
    </SectionCard>
  );
}

export default StatusSection;
