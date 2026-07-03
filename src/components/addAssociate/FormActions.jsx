import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function FormActions({ isSubmitting = false }) {
    const navigate = useNavigate();

    return (
        <div className="sticky bottom-0 flex justify-end gap-3 rounded-xl border bg-white p-4 shadow-lg">

            <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/")}
                disabled={isSubmitting}
            >
                Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Associate"}
            </Button>

        </div>
    );
}

export default FormActions;