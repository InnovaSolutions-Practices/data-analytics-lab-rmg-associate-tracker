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
  getPractices,
  getSubPractices,
} from "@/services/practiceService";

import {
  isRifStatus,
  mapOpportunityFromDb,
  mapTrainingFromDb,
} from "@/lib/associateMappers";

/* =========================================================
   NORMALIZE ASSOCIATE
========================================================= */

function normalizeAssociate(associate) {
  return {
    ...associate,

    // Basic
    grade: associate?.grade ?? "",
    benchDays: associate?.benchDays ?? 0,
    comments: associate?.comments ?? "",
    status: associate?.status ?? "Available",

    // Dates
    benchStartDate:
      associate?.benchStartDate ??
      associate?.bench_start_date ??
      "",

    lwdDate:
      associate?.lwdDate ??
      associate?.lwd_date ??
      "",

    allocationDate:
      associate?.allocationDate ??
      associate?.allocation_date ??
      "",

    // =====================================================
    // PRACTICE
    // =====================================================

    practiceId:
      associate?.practiceId ??
      associate?.practice_id ??
      "",

    subPracticeId:
      associate?.subPracticeId ??
      associate?.sub_practice_id ??
      "",

    practiceName:
      associate?.practiceName ??
      associate?.practices?.name ??
      associate?.practice ??
      "",

    subPracticeName:
      associate?.subPracticeName ??
      associate?.sub_practices?.name ??
      associate?.subpractice ??
      "",

    // =====================================================
    // SKILLS
    // =====================================================

    skills: Array.isArray(associate?.skills)
      ? associate.skills
      : typeof associate?.skills === "string"
        ? associate.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],

    // =====================================================
    // DEPLOYMENT / OPPORTUNITY
    // =====================================================

    opportunity:
      (associate?.opportunity && associate.opportunity !== "—" && associate.opportunity !== "-")
        ? associate.opportunity
        : associate?.opportunities?.[0]?.title || "—",

    stage:
      (associate?.stage && associate.stage !== "—" && associate.stage !== "-")
        ? associate.stage
        : associate?.opportunities?.[0]?.stage || "—",

    // =====================================================
    // JOURNEYS
    // =====================================================

    opportunities: Array.isArray(associate?.opportunities)
      ? associate.opportunities
      : [],

    trainings: Array.isArray(associate?.trainings)
      ? associate.trainings
      : [],
  };
}

/* =========================================================
   COMPONENT
========================================================= */

function AssociateDetails() {
  const { id } = useParams();

  const [associate, setAssociate] = useState(null);

  /* =======================================================
     PRACTICES
  ======================================================= */

  const [practices, setPractices] = useState([]);
  const [subPractices, setSubPractices] = useState([]);

  const [loadingPractices, setLoadingPractices] = useState(false);
  const [loadingSubPractices, setLoadingSubPractices] =
    useState(false);

  /* =======================================================
     PAGE STATE
  ======================================================= */

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState(null);

  /* =======================================================
     DIALOG
  ======================================================= */

  const [dialog, setDialog] = useState({
    open: false,
    type: null,
    mode: "add",
    item: null,
  });

  /* =========================================================
     LOAD ASSOCIATE
  ========================================================= */

  const loadAssociate = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    const data = await fetchAssociateByEmpId(id);

    console.log("========== ASSOCIATE API ==========");
    console.log("FULL DATA:", data);
    console.log("practiceId:", data?.practiceId);
    console.log("practice_id:", data?.practice_id);
    console.log("subPracticeId:", data?.subPracticeId);
    console.log("sub_practice_id:", data?.sub_practice_id);
    console.log("practiceName:", data?.practiceName);
    console.log("subPracticeName:", data?.subPracticeName);
    console.log("practices:", data?.practices);
    console.log("sub_practices:", data?.sub_practices);
    console.log("===================================");

    const normalized = normalizeAssociate(data);

    console.log("NORMALIZED:", normalized);
    console.log(
      "NORMALIZED PRACTICE:",
      normalized.practiceName
    );
    console.log(
      "NORMALIZED SUB PRACTICE:",
      normalized.subPracticeName
    );

    setAssociate(normalized);
  } catch (err) {
    console.error("LOAD ASSOCIATE ERROR:", err);
    setError(err.message || "Failed to load associate.");
    setAssociate(null);
  } finally {
    setLoading(false);
  }
}, [id]);

  useEffect(() => {
    loadAssociate();
  }, [loadAssociate]);

  /* =========================================================
     LOAD PRACTICES
  ========================================================= */

  useEffect(() => {
    const loadPractices = async () => {
      setLoadingPractices(true);

      try {
        const data = await getPractices();

        console.log(
          "PRACTICES FROM SERVICE:",
          data
        );

        setPractices(data ?? []);
      } catch (err) {
        console.error(
          "FAILED TO LOAD PRACTICES:",
          err
        );

        setSaveError(
          "Failed to load practices."
        );
      } finally {
        setLoadingPractices(false);
      }
    };

    loadPractices();
  }, []);

  /* =========================================================
     LOAD SUB PRACTICES
  ========================================================= */

  const loadSubPractices = async (practiceId) => {
    if (!practiceId) {
      setSubPractices([]);
      return;
    }

    setLoadingSubPractices(true);

    try {
      const data =
        await getSubPractices(practiceId);

      console.log(
        "SUB PRACTICES FROM SERVICE:",
        data
      );

      setSubPractices(data ?? []);
    } catch (err) {
      console.error(
        "FAILED TO LOAD SUB PRACTICES:",
        err
      );

      setSubPractices([]);
    } finally {
      setLoadingSubPractices(false);
    }
  };

  /* =========================================================
     EDIT TOGGLE
  ========================================================= */

  const handleEditToggle = async () => {
    if (!isEditMode) {
      const currentPracticeId = associate?.practiceId ? String(associate.practiceId) : "";
      const currentSubPracticeId = associate?.subPracticeId ? String(associate.subPracticeId) : "";
      const currentSubPracticeName = associate?.subPracticeName || "";

      let loadedSubs = [];
      if (currentPracticeId) {
        setLoadingSubPractices(true);
        try {
          loadedSubs = (await getSubPractices(currentPracticeId)) ?? [];
          setSubPractices(loadedSubs);
        } catch (err) {
          console.error("FAILED TO LOAD SUB PRACTICES:", err);
          setSubPractices([]);
        } finally {
          setLoadingSubPractices(false);
        }
      } else {
        setSubPractices([]);
      }

      // Reconcile sub-practice ID by matching ID or Name against loaded options
      let matchedSubId = currentSubPracticeId;
      if (loadedSubs.length > 0) {
        const found = loadedSubs.find(
          (s) => String(s.id) === String(currentSubPracticeId)
        ) || loadedSubs.find(
          (s) => String(s.name).trim().toLowerCase() === String(currentSubPracticeName).trim().toLowerCase()
        );
        if (found) {
          matchedSubId = String(found.id);
        }
      }

      const initialData = {
        ...associate,

        skills: Array.isArray(associate?.skills) ? [...associate.skills] : [],

        practiceId: currentPracticeId,
        subPracticeId: matchedSubId,
        practiceName: associate?.practiceName || "",
        subPracticeName: currentSubPracticeName,
      };

      setFormData(initialData);
    }

    setIsEditMode(true);
  };

  /* =========================================================
     CANCEL
  ========================================================= */

  const handleCancel = () => {
    setFormData(null);
    setIsEditMode(false);
    setSaveError(null);
    setSubPractices([]);
  };

  /* =========================================================
     GENERIC CHANGE
  ========================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSaveError(null);

    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: value,
      };

      if (name === "subPracticeId") {
        const selectedSub = subPractices.find((s) => String(s.id) === String(value));
        next.subPracticeName = selectedSub?.name || "";
      }

      /*
       * Status -> Proposed
       * Automatically set allocation date.
       */
      if (
        name === "status" &&
        value === "Proposed"
      ) {
        next.allocationDate =
          prev.allocationDate ||
          new Date()
            .toISOString()
            .slice(0, 10);
      }

      return next;
    });
  };

  /* =========================================================
     PRACTICE CHANGE
  ========================================================= */

  const handlePracticeChange = async (
    e
  ) => {
    const practiceId =
      e.target.value;

    const selectedPractice = practices.find((p) => String(p.id) === String(practiceId));

    setSaveError(null);

    /*
     * Change practice and reset
     * sub-practice.
     */
    setFormData((prev) => ({
      ...prev,

      practiceId,

      subPracticeId: "",

      practiceName: selectedPractice?.name || "",

      subPracticeName: "",
    }));

    /*
     * Load sub-practices for
     * selected practice.
     */
    await loadSubPractices(
      practiceId
    );
  };

  /* =========================================================
     SKILLS CHANGE
  ========================================================= */

  const handleSkillsChange = (e) => {
    setSaveError(null);

    setFormData((prev) => ({
      ...prev,

      skills: e.target.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }));
  };

  /* =========================================================
     SAVE ASSOCIATE
  ========================================================= */

  const handleSave = async () => {
    setSaveError(null);

    const gradeValue = String(
      formData?.grade ?? ""
    ).trim();

    /* -------------------------------------------------------
       VALIDATION
    ------------------------------------------------------- */

    if (!formData?.benchStartDate) {
      setSaveError(
        "Bench Start Date is required."
      );
      return;
    }

    if (!gradeValue) {
      setSaveError(
        "Grade is required."
      );
      return;
    }

    if (!formData?.practiceId) {
      setSaveError(
        "Practice is required."
      );
      return;
    }

    if (!formData?.subPracticeId) {
      setSaveError(
        "Sub Practice is required."
      );
      return;
    }

    if (
      isRifStatus(
        formData?.status
      ) &&
      !formData?.lwdDate
    ) {
      setSaveError(
        "LWD / Rolloff Date is required for RIF / RIF Initiated."
      );
      return;
    }

    /* -------------------------------------------------------
       VERIFY SUB PRACTICE
    ------------------------------------------------------- */

    const selectedSubPractice =
      subPractices.find(
        (subPractice) =>
          String(subPractice.id) ===
          String(
            formData.subPracticeId
          )
      );

    if (
      subPractices.length > 0 &&
      !selectedSubPractice
    ) {
      setSaveError(
        "Selected Sub Practice is not valid for the selected Practice."
      );
      return;
    }

    setIsSaving(true);

    try {
      /* -----------------------------------------------------
         FIND SELECTED PRACTICE
      ----------------------------------------------------- */

      const selectedPractice =
        practices.find(
          (practice) =>
            String(practice.id) ===
            String(
              formData.practiceId
            )
        );

      /* -----------------------------------------------------
         FIND SELECTED SUB PRACTICE
      ----------------------------------------------------- */

      const selectedSub =
        subPractices.find(
          (subPractice) =>
            String(
              subPractice.id
            ) ===
            String(
              formData.subPracticeId
            )
        );

      const resolvedSubName =
        selectedSub?.name ??
        formData.subPracticeName ??
        "";

      /* -----------------------------------------------------
         PAYLOAD
      ----------------------------------------------------- */

      const payload = {
        ...formData,

        grade: gradeValue,

        practiceId:
          formData.practiceId
            ? String(
                formData.practiceId
              )
            : "",

        subPracticeId:
          formData.subPracticeId
            ? String(
                formData.subPracticeId
              )
            : "",

        practiceName:
          selectedPractice?.name ??
          formData.practiceName ??
          "",

        subPracticeName: resolvedSubName,
        subPractice: resolvedSubName,

        lwdDate:
          isRifStatus(
            formData.status
          )
            ? formData.lwdDate
            : "",

        allocationDate:
          formData.status ===
          "Proposed"
            ? formData.allocationDate ||
              new Date()
                .toISOString()
                .slice(0, 10)
            : formData.allocationDate ||
              "",
      };

      console.log(
        "UPDATE ASSOCIATE PAYLOAD:",
        payload
      );

      /* -----------------------------------------------------
         UPDATE DATABASE
      ----------------------------------------------------- */

      await updateAssociate(
        associate.empId,
        payload
      );

      /* -----------------------------------------------------
         UPDATE LOCAL UI
      ----------------------------------------------------- */

      const updatedAssociate =
        normalizeAssociate({
          ...associate,
          ...payload,

          practiceId:
            payload.practiceId,

          subPracticeId:
            payload.subPracticeId,

          practiceName:
            selectedPractice?.name ??
            payload.practiceName,

          subPracticeName:
            selectedSub?.name ??
            payload.subPracticeName,
        });

      setAssociate(
        updatedAssociate
      );

      setFormData(null);
      setIsEditMode(false);
      setSubPractices([]);
      setSaveError(null);
    } catch (err) {
      console.error(
        "SAVE ASSOCIATE ERROR:",
        err
      );

      setSaveError(
        err.message ||
          "Failed to save profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  /* =========================================================
     OPPORTUNITY
  ========================================================= */

  const openAddOpportunity = () => {
    setDialog({
      open: true,
      type: "opportunity",
      mode: "add",
      item: null,
    });
  };

  const openEditOpportunity = (
    item
  ) => {
    setDialog({
      open: true,
      type: "opportunity",
      mode: "edit",
      item,
    });
  };

  /* =========================================================
     TRAINING
  ========================================================= */

  const openAddTraining = () => {
    setDialog({
      open: true,
      type: "training",
      mode: "add",
      item: null,
    });
  };

  const openEditTraining = (
    item
  ) => {
    setDialog({
      open: true,
      type: "training",
      mode: "edit",
      item,
    });
  };

  /* =========================================================
     CLOSE JOURNEY DIALOG
  ========================================================= */

  const closeJourneyDialog = () => {
    setDialog((prev) => ({
      ...prev,
      open: false,
    }));

    setSaveError(null);
  };

  /* =========================================================
     JOURNEY SAVE
  ========================================================= */

  const handleJourneySave = async (
    values
  ) => {
    setSaveError(null);
    setIsSaving(true);

    try {
      /* =====================================================
         OPPORTUNITY
      ===================================================== */

      if (
        dialog.type ===
        "opportunity"
      ) {
        if (
          dialog.mode === "add"
        ) {
          const newId =
            await createOpportunity(
              associate.empId,
              values
            );

          const outcome =
            values.status === "selected"
              ? "Selected"
              : values.status === "rejected"
                ? "Rejected"
                : "Customer Evaluation";

          setAssociate(
            (prev) => ({
              ...prev,
              opportunity: values.title || prev.opportunity,
              stage: outcome || prev.stage,
              opportunities: [
                mapOpportunityFromDb(
                  {
                    id: newId,
                    associate_id:
                      associate.empId,
                    opportunity_name:
                      values.title,
                    opportunity_date:
                      values.date ||
                      null,
                    stage: outcome,
                    outcome: outcome,
                    notes:
                      values.description ||
                      null,
                  }
                ),
                ...prev.opportunities,
              ],
            })
          );
        } else {
          await updateOpportunity(
            dialog.item.id,
            associate.empId,
            values
          );

          const outcome =
            values.status === "selected"
              ? "Selected"
              : values.status === "rejected"
                ? "Rejected"
                : "Customer Evaluation";

          setAssociate(
            (prev) => ({
              ...prev,
              opportunity: values.title || prev.opportunity,
              stage: outcome || prev.stage,
              opportunities:
                prev.opportunities.map(
                  (
                    opportunity
                  ) =>
                    opportunity.id ===
                    dialog.item.id
                      ? mapOpportunityFromDb(
                          {
                            id: dialog
                              .item
                              .id,
                            associate_id:
                              associate.empId,
                            opportunity_name:
                              values.title,
                            opportunity_date:
                              values.date ||
                              null,
                            stage: outcome,
                            outcome: outcome,
                            notes:
                              values.description ||
                              null,
                          }
                        )
                      : opportunity
                ),
            })
          );
        }
      }

      /* =====================================================
         TRAINING
      ===================================================== */

      else if (
        dialog.mode === "add"
      ) {
        const newId =
          await createTraining(
            associate.empId,
            values
          );

        setAssociate(
          (prev) => ({
            ...prev,

            trainings: [
              mapTrainingFromDb(
                {
                  id: newId,
                  associate_id:
                    associate.empId,
                  training_topic:
                    values.title,
                  start_date:
                    values.startDate ||
                    null,
                  completion_date:
                    values.completionDate ||
                    null,
                  status:
                    values.status ===
                    "in_progress"
                      ? "In progress"
                      : values.status ===
                          "completed"
                        ? "Completed"
                        : "Not started",
                  assigned_by:
                    values.assignedBy ||
                    null,
                  notes:
                    values.description ||
                    null,
                }
              ),
              ...prev.trainings,
            ],
          })
        );
      }

      /* =====================================================
         UPDATE TRAINING
      ===================================================== */

      else {
        await updateTraining(
          dialog.item.id,
          associate.empId,
          values
        );

        setAssociate(
          (prev) => ({
            ...prev,

            trainings:
              prev.trainings.map(
                (training) =>
                  training.id ===
                  dialog.item.id
                    ? mapTrainingFromDb(
                        {
                          id: dialog
                            .item
                            .id,
                          associate_id:
                            associate.empId,
                          training_topic:
                            values.title,
                          start_date:
                            values.startDate ||
                            null,
                          completion_date:
                            values.completionDate ||
                            null,
                          status:
                            values.status ===
                            "in_progress"
                              ? "In progress"
                              : values.status ===
                                  "completed"
                                ? "Completed"
                                : "Not started",
                          assigned_by:
                            values.assignedBy ||
                            null,
                          notes:
                            values.description ||
                            null,
                        }
                      )
                    : training
              ),
          })
        );
      }

      closeJourneyDialog();
    } catch (err) {
      console.error(
        "JOURNEY SAVE ERROR:",
        err
      );

      setSaveError(
        err.message ||
          "Failed to save record."
      );
    } finally {
      setIsSaving(false);
    }
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <PageShell>
        <TableSkeleton />
      </PageShell>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error || !associate) {
    return (
      <PageShell>
        <div className="page-card py-16 text-center">
          <p className="text-slate-600">
            {error ||
              "Associate not found."}
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={
              loadAssociate
            }
          >
            Retry
          </Button>
        </div>
      </PageShell>
    );
  }

  /* =========================================================
     ACTIVE TRAININGS
  ========================================================= */

  const activeTrainings =
    associate.trainings.filter(
      (training) =>
        training.status ===
        "in_progress"
    ).length;

  /* =========================================================
     UI
  ========================================================= */

  return (
    <PageShell className="space-y-6">

      {!isEditMode &&
        saveError && (
          <div className="alert-error">
            {saveError}
          </div>
        )}

      {/* =====================================================
          HEADER
      ===================================================== */}

      <AssociateHeader
        associate={associate}
        isEditMode={isEditMode}
        onToggleEdit={
          isEditMode
            ? handleCancel
            : handleEditToggle
        }
      />

      {/* =====================================================
          STATS
      ===================================================== */}

      <div className="grid gap-4 md:grid-cols-4">

        <StatCard
          value={
            associate.benchDays
          }
          label="Days on Bench"
          valueClassName="text-red-600"
        />

        <StatCard
          value={
            associate.grade || "—"
          }
          label="Grade"
        />

        <StatCard
          value={
            associate.opportunities
              .length
          }
          label="Opportunities"
        />

        <StatCard
          value={
            activeTrainings
          }
          label="Trainings Active"
        />

      </div>

      {/* =====================================================
          EDIT MODE
      ===================================================== */}

      {isEditMode ? (
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">

          {/* HEADER */}

          <div className="border-b border-slate-100 pb-4">

            <h2 className="section-title">
              Edit Associate
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Update profile details
              for this associate.
            </p>

          </div>

          {/* ERROR */}

          {saveError && (
            <div className="alert-error sticky top-3 z-20 shadow-md">
              {saveError}
            </div>
          )}

          {/* =================================================
              BASIC DETAILS
          ================================================= */}

          <div className="grid gap-5 md:grid-cols-2">

            {/* STATUS */}

            <div>
              <label className="field-label">
                Status
              </label>

              <select
                name="status"
                value={
                  formData?.status ||
                  ""
                }
                onChange={
                  handleChange
                }
                disabled={
                  isSaving
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              >
                <option value="Available">
                  Available
                </option>

                <option value="Proposed">
                  Proposed
                </option>

                <option value="Inactive">
                  Inactive
                </option>

                <option value="RIF Initiated">
                  RIF Initiated
                </option>

                <option value="RIF">
                  RIF
                </option>
              </select>
            </div>

            {/* GRADE */}

            <div>
              <label className="field-label">
                Grade *
              </label>

              <input
                name="grade"
                value={
                  formData?.grade ||
                  ""
                }
                onChange={
                  handleChange
                }
                placeholder="L3B"
                disabled={
                  isSaving
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              />
            </div>

            {/* =================================================
                PRACTICE
            ================================================= */}

            <div>
              <label className="field-label">
                Practice *
              </label>

              <select
                name="practiceId"
                value={
                  formData?.practiceId ||
                  ""
                }
                onChange={
                  handlePracticeChange
                }
                disabled={
                  loadingPractices ||
                  isSaving
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              >
                <option value="">
                  {loadingPractices
                    ? "Loading practices..."
                    : "Select Practice"}
                </option>

                {practices.map(
                  (practice) => (
                    <option
                      key={
                        practice.id
                      }
                      value={String(
                        practice.id
                      )}
                    >
                      {
                        practice.name
                      }
                    </option>
                  )
                )}
              </select>
            </div>

            {/* =================================================
                SUB PRACTICE
            ================================================= */}

            <div>
              <label className="field-label">
                Sub Practice *
              </label>

              <select
                name="subPracticeId"
                value={
                  formData?.subPracticeId ||
                  ""
                }
                onChange={
                  handleChange
                }
                disabled={
                  !formData?.practiceId ||
                  loadingSubPractices ||
                  isSaving
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              >
                <option value="">
                  {loadingSubPractices
                    ? "Loading sub-practices..."
                    : !formData?.practiceId
                      ? "Select Practice first"
                      : "Select Sub Practice"}
                </option>

                {subPractices.map(
                  (
                    subPractice
                  ) => (
                    <option
                      key={
                        subPractice.id
                      }
                      value={String(
                        subPractice.id
                      )}
                    >
                      {
                        subPractice.name
                      }
                    </option>
                  )
                )}
              </select>
            </div>

            {/* =================================================
                BENCH START DATE
            ================================================= */}

            <div>
              <label className="field-label">
                Bench Start Date *
              </label>

              <input
                type="date"
                name="benchStartDate"
                value={
                  formData?.benchStartDate ||
                  ""
                }
                onChange={
                  handleChange
                }
                required
                disabled={
                  isSaving
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              />
            </div>

            {/* =================================================
                ALLOCATION DATE
            ================================================= */}

            {formData?.status ===
              "Proposed" && (
              <div>

                <label className="field-label">
                  Allocation Date
                </label>

                <input
                  type="date"
                  name="allocationDate"
                  value={
                    formData?.allocationDate ||
                    ""
                  }
                  readOnly
                  className="mt-2 w-full rounded-lg border border-violet-200 bg-violet-50/80 px-3 py-2.5 text-sm text-violet-900 outline-none"
                />

                <p className="mt-1 text-xs text-slate-500">
                  Auto-set to today when
                  status is Proposed
                  (used for deployment %).
                </p>

              </div>
            )}

            {/* =================================================
                LWD
            ================================================= */}

            {isRifStatus(
              formData?.status
            ) && (
              <div>

                <label className="field-label">
                  LWD / Rolloff Date *
                </label>

                <input
                  type="date"
                  name="lwdDate"
                  value={
                    formData?.lwdDate ||
                    ""
                  }
                  onChange={
                    handleChange
                  }
                  disabled={
                    isSaving
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />

              </div>
            )}

          </div>

          {/* =================================================
              SKILLS
          ================================================= */}

          <div>

            <label className="field-label">
              Skills (comma separated)
            </label>

            <input
              value={
                formData?.skills?.join(
                  ", "
                ) || ""
              }
              onChange={
                handleSkillsChange
              }
              disabled={
                isSaving
              }
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
            />

          </div>

          {/* =================================================
              COMMENTS
          ================================================= */}

          <div>

            <label className="field-label">
              Comments
            </label>

            <textarea
              name="comments"
              value={
                formData?.comments ||
                ""
              }
              onChange={
                handleChange
              }
              rows={4}
              disabled={
                isSaving
              }
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
            />

          </div>

          {/* =================================================
              ACTIONS
          ================================================= */}

          <div className="space-y-3 border-t border-slate-100 pt-4">

            {saveError && (
              <div className="alert-error">
                {saveError}
              </div>
            )}

            <div className="flex gap-3">

              <Button
                type="button"
                onClick={
                  handleSave
                }
                disabled={
                  isSaving
                }
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isSaving
                  ? "Saving..."
                  : "Save Changes"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={
                  handleCancel
                }
                disabled={
                  isSaving
                }
              >
                Cancel
              </Button>

            </div>

          </div>

        </div>
      ) : (
        <>
          <ProfileSkillsSection
            associate={
              associate
            }
          />

          <JourneySection
            title="Opportunity Journey"
            items={
              associate.opportunities
            }
            onAdd={
              openAddOpportunity
            }
            onEdit={
              openEditOpportunity
            }
          />

          <JourneySection
            title="Learning Journey"
            items={
              associate.trainings
            }
            onAdd={
              openAddTraining
            }
            onEdit={
              openEditTraining
            }
          />
        </>
      )}

      {/* =====================================================
          JOURNEY DIALOG
      ===================================================== */}

      <JourneyDialog
        open={
          dialog.open
        }
        onClose={
          closeJourneyDialog
        }
        onSave={
          handleJourneySave
        }
        type={
          dialog.type
        }
        mode={
          dialog.mode
        }
        item={
          dialog.item
        }
        isSaving={
          isSaving
        }
      />

    </PageShell>
  );
}

export default AssociateDetails;