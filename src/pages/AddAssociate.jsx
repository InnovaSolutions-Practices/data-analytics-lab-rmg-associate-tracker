import { Form } from "@/components/ui/form";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import FormHeader from "@/components/addAssociate/FormHeader";
import IdentitySection from "@/components/addAssociate/IdentitySection";
import StatusSection from "@/components/addAssociate/StatusSection";
import DeploymentSection from "@/components/addAssociate/DeploymentSection";
import FormActions from "@/components/addAssociate/FormActions";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { associateSchema } from "@/lib/associateSchema";
import { defaultAssociate } from "@/lib/defaultAssociate";
import { createAssociate, employeeIdExists } from "@/lib/associatesApi";

function AddAssociate() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(associateSchema),
    defaultValues: defaultAssociate,
  });

  async function onSubmit(values) {
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const exists = await employeeIdExists(values.empId);

      if (exists) {
        form.setError("empId", {
          message: "This Employee ID already exists.",
        });
        return;
      }

      const empId = await createAssociate(values);

      navigate("/", {
        state: {
          message: `Associate ${values.name} (${empId}) added successfully.`,
        },
      });
    } catch (err) {
      setSubmitError(err.message || "Failed to save associate.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-6">
        {submitError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <FormHeader />

            <IdentitySection form={form} />

            <StatusSection form={form} />

            <DeploymentSection form={form} />

            <FormActions isSubmitting={isSubmitting} />
          </form>
        </Form>
      </div>
    </div>
  );
}

export default AddAssociate;
