import SectionCard from "./SectionCard";
import DaysOnBench from "./DaysOnBench";

import {
  DateField,
  SelectField,
  TextField,
  TextareaField,
} from "@/components/common/form";

import { Label } from "@/components/ui/label";
import { useWatch } from "react-hook-form";

import { isRifStatus } from "@/lib/associateMappers";

function StatusSection({ form }) {
  const status = useWatch({
    control: form.control,
    name: "status",
  });

  const showLwd = isRifStatus(status);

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
            { value: "Allocated", label: "Allocated" },
            { value: "Inactive", label: "Inactive" },
            { value: "RIF Initiated", label: "RIF Initiated" },
            { value: "RIF", label: "RIF" },
<<<<<<< Updated upstream
=======
            { value: "On Leave", label: "On Leave" },
            { value: "Shadow", label: "Shadow" },
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
=======
        {showLwd && (
          <DateField
            form={form}
            name="lwdDate"
            label="LWD / Rolloff Date"
            required
          />
        )}

>>>>>>> Stashed changes
        <div className="space-y-2">
          <Label>Days on Bench</Label>
          <DaysOnBench form={form} />
        </div>

      </div>

      {/* Skills Row */}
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
