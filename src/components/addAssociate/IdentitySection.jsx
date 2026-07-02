import SectionCard from "./SectionCard";

import {
  TextField,
} from "@/components/common/form";

function IdentitySection({ form }) {
  return (
    <SectionCard
      title="Who — Identity & Contact"
      subtitle="Basic employee information"
      color="bg-violet-600"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <TextField
          form={form}
          name="empId"
          label="Employee ID"
          placeholder="107716"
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
      </div>
    </SectionCard>
  );
}

export default IdentitySection;