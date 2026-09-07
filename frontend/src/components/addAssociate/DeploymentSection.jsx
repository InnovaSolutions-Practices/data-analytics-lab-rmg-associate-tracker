import SectionCard from "./SectionCard";

import {
  TextField,
  SelectField,
  DateField,
  TextareaField,
} from "@/components/common/form";

function DeploymentSection({ form }) {
  return (
    <SectionCard
      title="Deployment & Notes"
      subtitle="Opportunity and deployment information"
      color="emerald"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <TextField
          form={form}
          name="opportunity"
          label="Current Opportunity"
          placeholder="Client / Project Name"
        />

        <SelectField
          form={form}
          name="stage"
          label="Opportunity Stage"
          placeholder="Select Stage"
          options={[
            {
              value: "Customer Evaluation",
              label: "Customer Evaluation",
            },
            {
              value: "Selected",
              label: "Selected",
            },
            {
              value: "Rejected",
              label: "Rejected",
            },
          ]}
        />

        <DateField
          form={form}
          name="availabilityDate"
          label="Availability Date"
        />

        <SelectField
          form={form}
          name="trainingRequired"
          label="Training Required"
          placeholder="Select"
          options={[
            {
              value: "Yes",
              label: "Yes",
            },
            {
              value: "No",
              label: "No",
            },
          ]}
        />
      </div>

      <div className="mt-6">
        <TextareaField
          form={form}
          name="comments"
          label="Comments / Notes"
          placeholder="Additional remarks..."
          rows={5}
        />
      </div>
    </SectionCard>
  );
}

export default DeploymentSection;