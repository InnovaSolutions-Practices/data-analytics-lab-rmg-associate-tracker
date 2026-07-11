import { useEffect, useState } from "react";

import OpportunityForm from "./OpportunityForm";
import TrainingForm from "./TrainingForm";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { BriefcaseBusiness, GraduationCap } from "lucide-react";

export default function JourneyDialog({
  open,
  onClose,
  onSave,
  type,
  mode,
  item,
  isSaving = false,
}) {
  const [values, setValues] = useState({});

  useEffect(() => {
    if (!open) {
      setValues({});
      return;
    }

    if (mode === "edit" && item) {
      if (type === "opportunity") {
        setValues({
          title: item.title || "",
          stage: item.badges?.[0] || item.stage || "",
          status: item.status || "",
          date: item.date || "",
          description: item.description || "",
        });
      } else {
        setValues({
          title: item.title || "",
          status: item.status || "",
          date: item.date || "",
          assignedBy: item.assignedBy || "",
          description: item.description || "",
        });
      }
    } else {
      setValues({});
    }
  }, [open, mode, item, type]);

  const title =
    mode === "add"
      ? `Add ${type === "opportunity" ? "Opportunity" : "Training"}`
      : `Edit ${type === "opportunity" ? "Opportunity" : "Training"}`;

  const subtitle =
    type === "opportunity"
      ? "Maintain the associate's opportunity history."
      : "Maintain the associate's learning and certification history.";

  const Icon =
    type === "opportunity"
      ? BriefcaseBusiness
      : GraduationCap;

  const handleSave = () => {
    onSave?.(values);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <DialogContent
        className="
          max-w-3xl
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-0
          shadow-2xl
        "
      >
        {/* ================= HEADER ================= */}

        <div className="flex items-start gap-4 border-b bg-slate-50 px-8 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
            <Icon className="h-6 w-6 text-blue-600" />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-semibold text-slate-900">
              {title}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {subtitle}
            </p>
          </div>
        </div>

        {/* ================= BODY ================= */}

        <div className="max-h-[65vh] overflow-y-auto px-8 py-8">
          {type === "opportunity" && (
            <OpportunityForm
              item={item}
              mode={mode}
              values={values}
              onChange={setValues}
            />
          )}

          {type === "training" && (
            <TrainingForm
              item={item}
              mode={mode}
              values={values}
              onChange={setValues}
            />
          )}
        </div>

        {/* ================= FOOTER ================= */}

        <div className="flex items-center justify-end gap-3 border-t bg-slate-50 px-8 py-5">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>

          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving
              ? "Saving..."
              : mode === "add"
                ? type === "opportunity"
                  ? "Add Opportunity"
                  : "Add Training"
                : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}