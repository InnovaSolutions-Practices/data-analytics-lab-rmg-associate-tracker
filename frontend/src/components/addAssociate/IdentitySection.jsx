import SectionCard from "./SectionCard";

import {
  TextField,
  SelectField,
} from "@/components/common/form";

function IdentitySection({
  form,
  practices = [],
  subPractices = [],
  onPracticeChange,
}) {
  return (
    <SectionCard title="Identity">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <TextField
          form={form}
          name="empId"
          label="Employee ID"
          placeholder="EMP001"
          required
        />

        <TextField
          form={form}
          name="name"
          label="Full Name"
          placeholder="John Doe"
          required
        />

        <TextField
          form={form}
          name="phone"
          label="Contact Number"
          placeholder="9876543210"
        />

        <TextField
          form={form}
          name="email"
          label="Email"
          type="email"
          placeholder="john@innova.com"
        />

        <SelectField
          form={form}
          name="practiceId"
          label="Practice"
          placeholder="Select Practice"
          options={practices.map((practice) => ({
            label: practice.name,
            value: String(practice.id),
          }))}
          onValueChange={onPracticeChange}
          required
        />

        <SelectField
          form={form}
          name="subPracticeId"
          label="Sub Practice"
          placeholder="Select Sub Practice"
          options={subPractices.map((subPractice) => ({
            label: subPractice.name,
            value: String(subPractice.id),
          }))}
          disabled={!form.watch("practiceId")}
          required
        />
      </div>
    </SectionCard>
  );
}

export default IdentitySection;