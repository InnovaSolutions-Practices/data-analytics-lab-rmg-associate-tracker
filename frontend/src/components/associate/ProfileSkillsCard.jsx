import StatusBadge from "@/components/StatusBadge";
import StageBadge from "@/components/StageBadge";

export default function ProfileSkillsCard({
  data,
  mode = "view",
  onEdit,
}) {
  return (
    <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Profile & Skills
        </h2>

        {mode === "edit" && (
          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            Edit
          </button>
        )}
      </div>

      {/* =====================================================
          STATUS + BASIC INFO
      ===================================================== */}

      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={data.status} />

        {data.stage && (
          <StageBadge stage={data.stage} />
        )}

        <span className="text-sm text-gray-600">
          Bench Start:{" "}
          <span className="font-medium text-gray-800">
            {data.benchStartDate || "N/A"}
          </span>
        </span>

        <span className="text-sm text-gray-600">
          Experience:{" "}
          <span className="font-medium text-gray-800">
            {data.experience ?? 0} yrs
          </span>
        </span>

        <span className="text-sm text-gray-600">
          Last Customer:{" "}
          <span className="font-medium text-gray-800">
            {data.lastCustomer || "N/A"}
          </span>
        </span>
      </div>

      {/* =====================================================
          PRACTICE & SUB PRACTICE
      ===================================================== */}

      <div className="grid gap-4 md:grid-cols-2">

        {/* Practice */}

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Practice
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-900">
            {data.practiceName ||
              data.practice ||
              "N/A"}
          </p>
        </div>

        {/* Sub Practice */}

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Sub Practice
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-900">
            {data.subPracticeName ||
              data.subpractice ||
              "N/A"}
          </p>
        </div>

      </div>

      {/* =====================================================
          SKILLS
      ===================================================== */}

      <div>
        <h3 className="mb-2 text-sm font-medium text-gray-700">
          Skills & Tech Stack
        </h3>

        {Array.isArray(data.skills) &&
        data.skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="rounded-full border bg-gray-100 px-3 py-1 text-xs text-gray-700"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No skills available
          </p>
        )}
      </div>

      {/* =====================================================
          COMMENTS
      ===================================================== */}

      <div>
        <h3 className="mb-1 text-sm font-medium text-gray-700">
          Comments
        </h3>

        <p className="text-sm leading-relaxed text-gray-600">
          {data.comments || "No comments available"}
        </p>
      </div>

    </div>
  );
}