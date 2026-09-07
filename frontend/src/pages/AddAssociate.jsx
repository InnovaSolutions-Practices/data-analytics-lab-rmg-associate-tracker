import { Form } from "@/components/ui/form";

import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import FormHeader from "@/components/addAssociate/FormHeader";
import IdentitySection from "@/components/addAssociate/IdentitySection";
import StatusSection from "@/components/addAssociate/StatusSection";
import DeploymentSection from "@/components/addAssociate/DeploymentSection";
import TrainingSection from "@/components/addAssociate/TrainingSection";
import FormActions from "@/components/addAssociate/FormActions";
import PageShell from "@/components/layout/PageShell";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { associateSchema } from "@/lib/associateSchema";
import { defaultAssociate } from "@/lib/defaultAssociate";

import
  {
    createAssociate,
    employeeIdExists,
  } from "@/lib/associatesApi";

import
  {
    getPractices,
    getSubPractices,
  } from "@/services/practiceService";

function AddAssociate()
{
  const navigate = useNavigate();

  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [practices, setPractices] = useState([]);
  const [subPractices, setSubPractices] = useState([]);

  const form = useForm({
    resolver: zodResolver(associateSchema),
    defaultValues: defaultAssociate,
  });

  useEffect(() =>
  {
    loadPractices();
  }, []);

  async function loadPractices()
  {
    try
    {
      const data = await getPractices();
      setPractices(data ?? []);
    } catch (err)
    {
      console.error("Failed to load practices", err);
    }
  }

  async function handlePracticeChange(practiceId)
  {
    // Update selected practice
    form.setValue("practiceId", practiceId, {
      shouldValidate: true,
    });

    // Reset sub practice
    form.setValue("subPracticeId", "");

    if (!practiceId)
    {
      setSubPractices([]);
      return;
    }

    try
    {
      const data = await getSubPractices(practiceId);

      console.log("Sub Practices:", data);

      setSubPractices(data ?? []);
    } catch (err)
    {
      console.error("Failed to load sub practices", err);
      setSubPractices([]);
    }
  }

  async function onSubmit(values)
  {
    setSubmitError(null);
    setIsSubmitting(true);

    try
    {
      const exists = await employeeIdExists(values.empId);

      if (exists)
      {
        form.setError("empId", {
          message: "This Employee ID already exists.",
        });
        return;
      }
      console.log("Submitting values:", values);
      const empId = await createAssociate(values);

      navigate("/", {
        state: {
          message: `Associate ${values.name} (${empId}) added successfully.`,
        },
      });
    } catch (err)
    {
      setSubmitError(err.message || "Failed to save associate.");
    } finally
    {
      setIsSubmitting(false);
    }
  }

  return (
    <PageShell>
      {submitError && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">
          {submitError}
        </div>
      )}

      <Form {...form}>
        
        <form
        
          onSubmit={form.handleSubmit(
            onSubmit,
            (errors) =>
            {
              console.log("Errors", form.formState.errors);
              console.log("Validation Errors", errors);
              console.log(form.watch());
            }
          )}
          className="space-y-6"
        >
          <FormHeader />

          <IdentitySection
            form={form}
            practices={practices}
            subPractices={subPractices}
            onPracticeChange={handlePracticeChange}
          />

          <StatusSection form={form} />

          <DeploymentSection form={form} />

          <TrainingSection form={form} />

          <FormActions isSubmitting={isSubmitting} />
        </form>
      </Form>
    </PageShell>
  );
}

export default AddAssociate;