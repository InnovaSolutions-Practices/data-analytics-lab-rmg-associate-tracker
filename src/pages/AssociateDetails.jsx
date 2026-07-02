import { useParams } from "react-router-dom";
import { useState } from "react";

import AssociateHeader from "@/components/associate/AssociateHeader";
import StatCard from "@/components/associate/StatCard";
import ProfileSkillsSection from "@/components/associate/ProfileSkillsSection";
import JourneySection from "@/components/associate/journey/JourneySection";
import JourneyDialog from "@/components/associate/journey/JourneyDialog";

import associates from "@/data/associates";

function normalizeAssociate(associate) {
  return {
    ...associate,

    experience: associate?.experience ?? 0,
    benchDays: associate?.benchDays ?? 0,
    lastCustomer: associate?.lastCustomer ?? "N/A",
    comments: associate?.comments ?? "",
    status: associate?.status ?? "Bench",
    benchStartDate: associate?.benchStartDate ?? "",

    skills: Array.isArray(associate?.skills)
      ? associate.skills
      : typeof associate?.skills === "string"
      ? associate.skills.split(",").map((s) => s.trim())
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

  const original = associates.find((item) => item.empId === id);

  if (!original) {
    return (
      <div className="mx-auto max-w-7xl p-8 text-center text-gray-500">
        Associate not found.
      </div>
    );
  }

  // ================= LOCAL ASSOCIATE STATE =================

  const [associate, setAssociate] = useState(() =>
    normalizeAssociate(original)
  );

  const [isEditMode, setIsEditMode] = useState(false);

  const [formData, setFormData] = useState(null);

  const [dialog, setDialog] = useState({
    open: false,
    type: null,
    mode: "add",
    item: null,
  });

  // ================= PROFILE HANDLERS =================

  const handleEditToggle = () => {
    if (!isEditMode) {
      setFormData({ ...associate });
    }

    setIsEditMode(true);
  };

  const handleCancel = () => {
    setFormData(null);
    setIsEditMode(false);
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

  const handleSave = () => {
    setAssociate(formData);

    // Mock persistence
    Object.assign(original, formData);

    setFormData(null);
    setIsEditMode(false);
  };

  // ================= JOURNEY DIALOG =================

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
  };

  // ================= SAVE JOURNEY =================

  const handleJourneySave = (values) => {
    setAssociate((prev) => {
      // ---------------- OPPORTUNITY ----------------

      if (dialog.type === "opportunity") {
        const opportunities =
          dialog.mode === "add"
            ? [
                ...prev.opportunities,
                {
                  id: Date.now(),
                  ...values,
                  badges: values.stage ? [values.stage] : [],
                },
              ]
            : prev.opportunities.map((opportunity) =>
                opportunity.id === dialog.item.id
                  ? {
                      ...opportunity,
                      ...values,
                      badges: values.stage ? [values.stage] : [],
                    }
                  : opportunity
              );

        return {
          ...prev,
          opportunities,
        };
      }

      // ---------------- TRAINING ----------------

      const trainings =
        dialog.mode === "add"
          ? [
              ...prev.trainings,
              {
                id: Date.now(),
                ...values,
              },
            ]
          : prev.trainings.map((training) =>
              training.id === dialog.item.id
                ? {
                    ...training,
                    ...values,
                  }
                : training
            );

      return {
        ...prev,
        trainings,
      };
    });

    closeJourneyDialog();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* ================= HEADER ================= */}

      <AssociateHeader
        associate={associate}
        isEditMode={isEditMode}
        onToggleEdit={handleEditToggle}
      />

      {/* ================= STATS ================= */}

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
          value={associate.trainings.length}
          label="Trainings"
        />
      </div>

      {/* ================= PROFILE ================= */}

      {isEditMode ? (
        <div className="space-y-4 rounded-xl border bg-white p-6 shadow">
          <h2 className="text-lg font-semibold">
            Edit Associate
          </h2>

          <div>
            <label className="text-sm text-gray-500">
              Status
            </label>

            <select
              name="status"
              value={formData?.status || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            >
              <option value="Bench">Bench</option>
              <option value="Allocated">Allocated</option>
              <option value="Training">Training</option>
              <option value="Shadow">Shadow</option>
              <option value="On Notice">On Notice</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-500">
              Bench Start Date
            </label>

            <input
              type="date"
              name="benchStartDate"
              value={formData?.benchStartDate || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">
              Last Customer
            </label>

            <input
              name="lastCustomer"
              value={formData?.lastCustomer || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">
              Experience
            </label>

            <input
              name="experience"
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
            <label className="text-sm text-gray-500">
              Comments
            </label>

            <textarea
              name="comments"
              value={formData?.comments || ""}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border p-2"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              className="rounded-lg bg-green-600 px-4 py-2 text-white"
            >
              Save
            </button>

            <button
              onClick={handleCancel}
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

      {/* ================= JOURNEY DIALOG ================= */}

      <JourneyDialog
        open={dialog.open}
        onClose={closeJourneyDialog}
        onSave={handleJourneySave}
        type={dialog.type}
        mode={dialog.mode}
        item={dialog.item}
      />
    </div>
  );
}

export default AssociateDetails;