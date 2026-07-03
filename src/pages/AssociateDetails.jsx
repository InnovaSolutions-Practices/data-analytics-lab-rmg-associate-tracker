import { useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";

import AssociateHeader from "@/components/associate/AssociateHeader";
import StatCard from "@/components/associate/StatCard";
import ProfileSkillsSection from "@/components/associate/ProfileSkillsSection";
import JourneySection from "@/components/associate/journey/JourneySection";
import JourneyDialog from "@/components/associate/journey/JourneyDialog";
import TableSkeleton from "@/components/TableSkeleton";

import {
  fetchAssociateByEmpId,
  updateAssociate,
  createOpportunity,
  updateOpportunity,
  createTraining,
  updateTraining,
} from "@/lib/associatesApi";
import { mapOpportunityFromDb, mapTrainingFromDb } from "@/lib/associateMappers";

function normalizeAssociate(associate) {
  return {
    ...associate,
    experience: associate?.experience ?? 0,
    benchDays: associate?.benchDays ?? 0,
    comments: associate?.comments ?? "",
    status: associate?.status ?? "Available",
    benchStartDate: associate?.benchStartDate ?? "",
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
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSkillsChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      skills: e.target.value.split(",").map((s) => s.trim()),
    }));
  };

  const handleSave = async () => {
    setSaveError(null);
    setIsSaving(true);

    try {
      await updateAssociate(associate.empId, formData);
      setAssociate(normalizeAssociate({ ...associate, ...formData }));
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
    setDialog({
      open: false,
      type: null,
      mode: "add",
      item: null,
    });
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
                stage: values.stage || null,
                outcome:
                  values.status === "completed"
                    ? "Cleared"
                    : values.status === "rejected"
                      ? "Not cleared"
                      : "Pending",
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
                    stage: values.stage || null,
                    outcome:
                      values.status === "completed"
                        ? "Cleared"
                        : values.status === "rejected"
                          ? "Not cleared"
                          : "Pending",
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
              start_date: values.date || null,
              status:
                values.status === "progress"
                  ? "In progress"
                  : values.status === "completed"
                    ? "Completed"
                    : values.status === "expired"
                      ? "On hold"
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
                  start_date: values.date || null,
                  status:
                    values.status === "progress"
                      ? "In progress"
                      : values.status === "completed"
                        ? "Completed"
                        : values.status === "expired"
                          ? "On hold"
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
      <div className="mx-auto max-w-7xl p-6">
        <TableSkeleton />
      </div>
    );
  }

  if (error || !associate) {
    return (
      <div className="mx-auto max-w-7xl p-8 text-center text-gray-500">
        <p>{error || "Associate not found."}</p>
        <button
          type="button"
          onClick={loadAssociate}
          className="mt-4 text-blue-600 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  const activeTrainings = associate.trainings.filter(
    (training) => training.status === "progress"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {saveError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {saveError}
        </div>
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
          value={associate.experience}
          label="Experience"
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
        <div className="space-y-4 rounded-xl border bg-white p-6 shadow">
          <h2 className="text-lg font-semibold">Edit Associate</h2>

          <div>
            <label className="text-sm text-gray-500">Status</label>
            <select
              name="status"
              value={formData?.status || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            >
              <option value="Available">Available</option>
              <option value="RIF">RIF</option>
              <option value="On Leave">On Leave</option>
              <option value="Shadow">Shadow</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-500">Bench Start Date</label>
            <input
              type="date"
              name="benchStartDate"
              value={formData?.benchStartDate || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">Experience (Years)</label>
            <input
              name="experience"
              type="number"
              value={formData?.experience || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">
              Skills (comma separated)
            </label>
            <input
              value={formData?.skills?.join(", ") || ""}
              onChange={handleSkillsChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">Comments</label>
            <textarea
              name="comments"
              value={formData?.comments || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="rounded-lg border px-4 py-2"
            >
              Cancel
            </button>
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
    </div>
  );
}

export default AssociateDetails;
