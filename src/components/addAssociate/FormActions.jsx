import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function FormActions() {
    const navigate = useNavigate();

    return (
        <div className="sticky bottom-0 flex justify-end gap-3 rounded-xl border bg-white p-4 shadow-lg">

            <Button
                variant="outline"
                onClick={() => navigate("/")}
            >
                Cancel
            </Button>

            <Button type="submit">
                Save Associate
            </Button>

        </div>
    );
}

export default FormActions;