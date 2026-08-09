import StatusBadge from "@/components/StatusBadge";
import { isRifStatus } from "@/lib/associateMappers";

export default function ProfileSkillsSection({ associate }) {
  const skillsArray = Array.isArray(associate?.skills)
    ? associate.skills
    : typeof associate?.skills === "string"
      ? associate.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const fields = [
    {
      label: "Status",
      value: associate?.status ?? "N/A",
    },
    {
      label: "Grade",
      value: associate?.grade || "—",
    },
    {
      label: "Practice",
      value:
        associate?.practiceName ||
        associate?.practice ||
        "—",
    },
    {
      label: "Sub Practice",
      value:
        associate?.subPracticeName ||
        associate?.subpractice ||
        "—",
    },
    {
      label: "Bench Start Date",
      value: associate?.benchStartDate || "—",
    },

    ...(associate?.status === "Proposed"
      ? [
          {
            label: "Allocation Date",
            value: associate?.allocationDate || "—",
          },
        ]
      : []),

    ...(isRifStatus(associate?.status)
      ? [
          {
            label: "LWD / Rolloff Date",
            value: associate?.lwdDate || "—",
          },
        ]
      : []),

    {
      label: "Current Opportunity",
      value: associate?.opportunity || "—",
    },
    {
      label: "Stage",
      value: associate?.stage || "—",
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="relative mb-6 flex items-center justify-between border-b border-slate-100 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Profile Overview
          </p>

          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Profile & Skills
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Current bench status and technical profile
          </p>
        </div>

        <StatusBadge status={associate?.status} />
      </div>

      {/* =====================================================
          PROFILE FIELDS
      ===================================================== */}

      <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => (
          <div
            key={field.label}
            className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white px-4 py-4 shadow-sm"
          >
            <p className="field-label">
              {field.label}
            </p>

            <p className="field-value">
              {field.value}
            </p>
          </div>
        ))}
      </div>

      {/* =====================================================
          SKILLS
      ===================================================== */}

      <div className="relative mt-6 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/50 p-5">
        <p className="field-label">
          Skills & Tech Stack
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {skillsArray.length ? (
            skillsArray.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="skill-chip"
              >
                {skill}
              </span>
            ))
          ) : (
            <span className="text-sm text-slate-400">
              No skills listed
            </span>
          )}
        </div>
      </div>

      {/* =====================================================
          COMMENTS
      ===================================================== */}

      <div className="relative mt-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
        <p className="field-label">
          Comments
        </p>

        <p className="mt-2 text-sm leading-7 text-slate-700">
          {associate?.comments || "No comments available."}
        </p>
      </div>
    </div>
  );
}