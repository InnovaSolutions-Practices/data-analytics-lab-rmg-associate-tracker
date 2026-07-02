import SectionCard from "./SectionCard";
import DaysOnBench from "./DaysOnBench";

import {
  DateField,
  SelectField,
  TextField,
  TextareaField,
} from "@/components/common/form";

import { Label } from "@/components/ui/label";

function StatusSection({ form }) {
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
            { value: "Allocated", label: "Allocated" },
            { value: "RIF", label: "RIF" },
            { value: "Notice", label: "Notice Period" },
          ]}
        />

        <DateField
          form={form}
          name="benchStartDate"
          label="Bench Start Date"
          required
        />

        <TextField
          form={form}
          name="experience"
          label="Experience (Years)"
          type="number"
          placeholder="5"
          required
        />

        <div className="space-y-2">
          <Label>Days on Bench</Label>

          <DaysOnBench form={form} />
        </div>

        <TextField
          form={form}
          name="primarySkill"
          label="Primary Skill"
          placeholder="Snowflake"
          required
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