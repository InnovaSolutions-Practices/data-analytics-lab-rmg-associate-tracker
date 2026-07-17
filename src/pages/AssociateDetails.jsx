import { useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";

import AssociateHeader from "@/components/associate/AssociateHeader";
import StatCard from "@/components/associate/StatCard";
import ProfileSkillsSection from "@/components/associate/ProfileSkillsSection";
import JourneySection from "@/components/associate/journey/JourneySection";
import JourneyDialog from "@/components/associate/journey/JourneyDialog";
import TableSkeleton from "@/components/TableSkeleton";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";

import {
  fetchAssociateByEmpId,
  updateAssociate,
  createOpportunity,
  updateOpportunity,
  createTraining,
  updateTraining,
} from "@/lib/associatesApi";
import {
  isRifStatus,
  mapOpportunityFromDb,
  mapTrainingFromDb,
} from "@/lib/associateMappers";

function normalizeAssociate(associate) {
  return {
    ...associate,
    grade: associate?.grade ?? "",
    benchDays: associate?.benchDays ?? 0,
    comments: associate?.comments ?? "",
    status: associate?.status ?? "Available",
    benchStartDate: associate?.benchStartDate ?? "",
    lwdDate: associate?.lwdDate ?? "",
    allocationDate: associate?.allocationDate ?? "",
    skills: Array.isArray(associate?.skills)
      ? associate.skills
      : typeof associate?.skills === "string"
        ? associate.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    opportunities: Array.isArray(associate?.opportunities)
      ? associate.opportunities
      : [],
    trainings: Array.isArray(associate?.trainings)
      ? associate.trainings
      : [],
  };
}

function AssociateDetails() {
  const { id } = useParams();

  const [associate, setAssociate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState(null);

  const [dialog, setDialog] = useState({
    open: false,
    type: null,
    mode: "add",
    item: null,
  });

  const loadAssociate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchAssociateByEmpId(id);
      setAssociate(normalizeAssociate(data));
    } catch (err) {
      setError(err.message || "Failed to load associate.");
      setAssociate(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAssociate();
  }, [loadAssociate]);

  const handleEditToggle = () => {
    if (!isEditMode) {
      setFormData({ ...associate });
    }

    setIsEditMode(true);
  };

  const handleCancel = () => {
    setFormData(null);
    setIsEditMode(false);
    setSaveError(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSaveError(null);

    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: value,
      };

      // When status becomes Proposed, stamp allocation date = today (visible automatically)
      if (name === "status" && value === "Proposed") {
        next.allocationDate =
          prev.allocationDate || new Date().toISOString().slice(0, 10);
      }

      return next;
    });
  };

  const handleSkillsChange = (e) => {
    setSaveError(null);
    setFormData((prev) => ({
      ...prev,
      skills: e.target.value.split(",").map((s) => s.trim()),
    }));
  };

  const handleSave = async () => {
    setSaveError(null);

    const gradeValue = String(formData?.grade ?? "").trim();

    if (!formData?.benchStartDate) {
      setSaveError("Bench Start Date is required.");
      return;
    }

    if (!gradeValue) {
      setSaveError("Grade is required.");
      return;
    }

    if (isRifStatus(formData?.status) && !formData?.lwdDate) {
      setSaveError("LWD / Rolloff Date is required for RIF / RIF Initiated.");
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        ...formData,
        grade: gradeValue,
        lwdDate: isRifStatus(formData.status) ? formData.lwdDate : "",
        // Stamp allocation date in-app when status is Proposed
        allocationDate:
          formData.status === "Proposed"
            ? formData.allocationDate || new Date().toISOString().slice(0, 10)
            : formData.allocationDate || "",
      };
      await updateAssociate(associate.empId, payload);
      setAssociate(normalizeAssociate({ ...associate, ...payload }));
      setFormData(null);
      setIsEditMode(false);
    } catch (err) {
      setSaveError(err.message || "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const openAddOpportunity = () => {
    setDialog({
      open: true,
      type: "opportunity",
      mode: "add",
      item: null,
    });
  };

  const openEditOpportunity = (item) => {
    setDialog({
      open: true,
      type: "opportunity",
      mode: "edit",
      item,
    });
  };

  const openAddTraining = () => {
    setDialog({
      open: true,
      type: "training",
      mode: "add",
      item: null,
    });
  };

  const openEditTraining = (item) => {
    setDialog({
      open: true,
      type: "training",
      mode: "edit",
      item,
    });
  };

  const closeJourneyDialog = () => {
    setDialog((prev) => ({
      ...prev,
      open: false,
    }));

    setSaveError(null);
  };

  const handleJourneySave = async (values) => {
    setSaveError(null);
    setIsSaving(true);

    try {
      if (dialog.type === "opportunity") {
        if (dialog.mode === "add") {
          const newId = await createOpportunity(associate.empId, values);

          setAssociate((prev) => ({
            ...prev,
            opportunities: [
              mapOpportunityFromDb({
                id: newId,
                associate_id: associate.empId,
                opportunity_name: values.title,
                opportunity_date: values.date || null,
                stage: null,
                outcome:
                  values.status === "selected"
                    ? "Selected"
                    : values.status === "rejected"
                      ? "Rejected"
                      : "Customer Evaluation",
                notes: values.description || null,
              }),
              ...prev.opportunities,
            ],
          }));
        } else {
          await updateOpportunity(
            dialog.item.id,
            associate.empId,
            values
          );

          setAssociate((prev) => ({
            ...prev,
            opportunities: prev.opportunities.map((opportunity) =>
              opportunity.id === dialog.item.id
                ? mapOpportunityFromDb({
                  id: dialog.item.id,
                  associate_id: associate.empId,
                  opportunity_name: values.title,
                  opportunity_date: values.date || null,
                  stage: null,
                  outcome:
                    values.status === "selected"
                      ? "Selected"
                      : values.status === "rejected"
                        ? "Rejected"
                        : "Customer Evaluation",
                  notes: values.description || null,
                })
                : opportunity
            ),
          }));
        }
      } else if (dialog.mode === "add") {
        const newId = await createTraining(associate.empId, values);

        setAssociate((prev) => ({
          ...prev,
          trainings: [
            mapTrainingFromDb({
              id: newId,
              associate_id: associate.empId,
              training_topic: values.title,
              start_date: values.startDate || null,
              completion_date: values.completionDate || null,
              status:
                values.status === "in_progress"
                  ? "In progress"
                  : values.status === "completed"
                    ? "Completed"
                    : "Not started",
              assigned_by: values.assignedBy || null,
              notes: values.description || null,
            }),
            ...prev.trainings,
          ],
        }));
      } else {
        await updateTraining(dialog.item.id, associate.empId, values);

        setAssociate((prev) => ({
          ...prev,
          trainings: prev.trainings.map((training) =>
            training.id === dialog.item.id
              ? mapTrainingFromDb({
                id: dialog.item.id,
                associate_id: associate.empId,
                training_topic: values.title,
                start_date: values.startDate || null,
                completion_date: values.completionDate || null,
                status:
                  values.status === "in_progress"
                    ? "In progress"
                    : values.status === "completed"
                      ? "Completed"
                      : "Not started",
                assigned_by: values.assignedBy || null,
                notes: values.description || null,
              })
              : training
          ),
        }));
      }

      closeJourneyDialog();
    } catch (err) {
      setSaveError(err.message || "Failed to save record.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <TableSkeleton />
      </PageShell>
    );
  }

  if (error || !associate) {
    return (
      <PageShell>
        <div className="page-card py-16 text-center">
          <p className="text-slate-600">{error || "Associate not found."}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={loadAssociate}
          >
            Retry
          </Button>
        </div>
      </PageShell>
    );
  }

  const activeTrainings = associate.trainings.filter(
    (training) => training.status === "in_progress"
  ).length;
  return (
    <PageShell className="space-y-6">
      {!isEditMode && saveError && (
        <div className="alert-error">{saveError}</div>
      )}

      <AssociateHeader
        associate={associate}
        isEditMode={isEditMode}
        onToggleEdit={isEditMode ? handleCancel : handleEditToggle}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          value={associate.benchDays}
          label="Days on Bench"
          valueClassName="text-red-600"
        />

        <StatCard
          value={associate.grade || "—"}
          label="Grade"
        />

        <StatCard
          value={associate.opportunities.length}
          label="Opportunities"
        />

        <StatCard
          value={activeTrainings}
          label="Trainings Active"
        />
      </div>

      {isEditMode ? (
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="section-title">Edit Associate</h2>
            <p className="mt-1 text-sm text-slate-500">
              Update profile details for this associate.
            </p>
          </div>

          {saveError && (
            <div className="alert-error sticky top-3 z-20 shadow-md">
              {saveError}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="field-label">Status</label>
              <select
                name="status"
                value={formData?.status || ""}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Available">Available</option>
                <option value="Proposed">Proposed</option>
                <option value="Inactive">Inactive</option>
                <option value="RIF Initiated">RIF Initiated</option>
                <option value="RIF">RIF</option>
              </select>
            </div>

            <div>
              <label className="field-label">Grade *</label>
              <input
                name="grade"
                value={formData?.grade || ""}
                onChange={handleChange}
                placeholder="L3B"
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="field-label">Bench Start Date *</label>
              <input
                type="date"
                name="benchStartDate"
                value={formData?.benchStartDate || ""}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {formData?.status === "Proposed" && (
              <div>
                <label className="field-label">Allocation Date</label>
                <input
                  type="date"
                  name="allocationDate"
                  value={formData?.allocationDate || ""}
                  readOnly
                  className="mt-2 w-full rounded-lg border border-violet-200 bg-violet-50/80 px-3 py-2.5 text-sm text-violet-900 outline-none"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Auto-set to today when status is Proposed (used for deployment %).
                </p>
              </div>
            )}

            {isRifStatus(formData?.status) && (
              <div>
                <label className="field-label">LWD / Rolloff Date *</label>
                <input
                  type="date"
                  name="lwdDate"
                  value={formData?.lwdDate || ""}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            )}
          </div>

          <div>
            <label className="field-label">Skills (comma separated)</label>
            <input
              value={formData?.skills?.join(", ") || ""}
              onChange={handleSkillsChange}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="field-label">Comments</label>
            <textarea
              name="comments"
              value={formData?.comments || ""}
              onChange={handleChange}
              rows={4}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            {saveError && (
              <div className="alert-error">
                {saveError}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <ProfileSkillsSection associate={associate} />

          <JourneySection
            title="Opportunity Journey"
            items={associate.opportunities}
            onAdd={openAddOpportunity}
            onEdit={openEditOpportunity}
          />

          <JourneySection
            title="Learning Journey"
            items={associate.trainings}
            onAdd={openAddTraining}
            onEdit={openEditTraining}
          />
        </>
      )}

      <JourneyDialog
        open={dialog.open}
        onClose={closeJourneyDialog}
        onSave={handleJourneySave}
        type={dialog.type}
        mode={dialog.mode}
        item={dialog.item}
        isSaving={isSaving}
      />
    </PageShell>
  );
}

export default AssociateDetails;
