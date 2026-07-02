import { Form } from "@/components/ui/form";

import FormHeader from "@/components/addAssociate/FormHeader";
import IdentitySection from "@/components/addAssociate/IdentitySection";
import StatusSection from "@/components/addAssociate/StatusSection";
import DeploymentSection from "@/components/addAssociate/DeploymentSection";
import FormActions from "@/components/addAssociate/FormActions";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { associateSchema } from "@/lib/associateSchema";

import { defaultAssociate } from "@/lib/defaultAssociate";

function AddAssociate() {

  const form = useForm({

    resolver: zodResolver(associateSchema),

    defaultValues: defaultAssociate,

  });

  function onSubmit(values) {

    console.log(values);

  }

  return (

    <div className="min-h-screen bg-slate-100 py-8">

      <div className="mx-auto max-w-7xl space-y-6 px-6">

        <Form {...form}>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >

            <FormHeader />

            <IdentitySection form={form} />

            <StatusSection form={form} />

            <DeploymentSection form={form} />

            <FormActions />

          </form>

        </Form>

      </div>

    </div>

  );
}

export default AddAssociate;