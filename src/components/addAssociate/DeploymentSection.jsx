import { useWatch } from "react-hook-form";

import SectionCard from "./SectionCard";

import {
  TextField,
  SelectField,
  DateField,
  TextareaField,
  FileUploadField,
} from "@/components/common/form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";

import { Switch } from "@/components/ui/switch";

function DeploymentSection({ form }) {
  const trainingRequired = useWatch({
    control: form.control,
    name: "trainingRequired",
  });

  return (
    <SectionCard
      title="Deployment & Notes"
      subtitle="Opportunity and deployment information"
      color="bg-emerald-600"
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
              value: "Identified",
              label: "Identified",
            },
            {
              value: "Submitted",
              label: "Submitted",
            },
            {
              value: "Customer Evaluation",
              label: "Customer Evaluation",
            },
            {
              value: "Interview",
              label: "Interview",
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

        <FormField
          control={form.control}
          name="trainingRequired"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Training Required
              </FormLabel>

              <FormControl>
                <div className="flex h-11 items-center rounded-md border px-4">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />

                  <span className="ml-3 text-sm">
                    {field.value ? "Yes" : "No"}
                  </span>
                </div>
              </FormControl>
            </FormItem>
          )}
        />

      </div>

      {trainingRequired && (
        <div className="mt-6">
          <TextareaField
            form={form}
            name="trainingDetails"
            label="Training Details"
            placeholder="Mention required trainings..."
            rows={3}
          />
        </div>
      )}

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