import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

function FormHeader() {
  const navigate = useNavigate();

  return (
    <div className="hero-banner relative">
      <div className="relative z-10">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mb-5 rounded-full border-0 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to dashboard
        </Button>

        <p className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-100">
          Onboarding
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Add New Associate
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/90 sm:text-base">
          Capture identity, bench status, skills, and deployment details to add a
          new associate to the RMG tracker.
        </p>
      </div>
    </div>
  );
}

export default FormHeader;
