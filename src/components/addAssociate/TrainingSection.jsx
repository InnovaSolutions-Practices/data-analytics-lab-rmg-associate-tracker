import { useEffect } from "react";
import { useWatch } from "react-hook-form";

import SectionCard from "./SectionCard";

import {
  TextField,
  SelectField,
  DateField,
  TextareaField,
} from "@/components/common/form";

function TrainingSection({ form }) {
  const trainingStatus = useWatch({
    control: form.control,
    name: "trainingStatus",
  });

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];

    // Auto-populate completion date when training is completed
    if (trainingStatus === "completed") {
      if (!form.getValues("trainingCompletionDate")) {
        form.setValue("trainingCompletionDate", today);
      }
    } else {
      form.setValue("trainingCompletionDate", "");
    }
  }, [trainingStatus, form]);

  return (
    <SectionCard
      title="Training & Notes"
      subtitle="Training assignment and certification information"
      color="bg-sky-600"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <TextField
          form={form}
          name="trainingName"
          label="Training Name"
          placeholder="AWS Certified Developer Associate"
        />

        <TextField
          form={form}
          name="assignedBy"
          label="Assigned By"
          placeholder="RMG Team"
        />

        <SelectField
          form={form}
          name="trainingStatus"
          label="Training Status"
          placeholder="Select Status"
          options={[
            {
              value: "not_started",
              label: "Not Started",
            },
            {
              value: "in_progress",
              label: "In Progress",
            },
            {
              value: "completed",
              label: "Completed",
            },
          ]}
        />

        <DateField
          form={form}
          name="trainingStartDate"
          label="Start Date"
        />

        <DateField
          form={form}
          name="trainingCompletionDate"
          label="Completion Date"
          disabled
        />
      </div>

      <div className="mt-6">
        <TextareaField
          form={form}
          name="trainingDescription"
          label="Training Notes"
          placeholder="Certification details, learning objectives, remarks..."
          rows={5}
        />
      </div>
    </SectionCard>
  );
}

export default TrainingSection;