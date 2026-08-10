import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function FormActions({ isSubmitting = false }) {
  const navigate = useNavigate();

  return (
    <div className="sticky bottom-4 z-10 flex justify-end gap-3 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-[0_12px_40px_-12px_rgba(30,64,175,0.35)] backdrop-blur-xl">
      <Button
        type="button"
        variant="outline"
        className="rounded-xl"
        onClick={() => navigate("/")}
        disabled={isSubmitting}
      >
        Cancel
      </Button>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 shadow-lg shadow-indigo-500/30 hover:from-blue-700 hover:to-indigo-700"
      >
        {isSubmitting ? "Saving..." : "Save Associate"}
      </Button>
    </div>
  );
}

export default FormActions;
