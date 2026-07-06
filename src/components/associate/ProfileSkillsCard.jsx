import StatusBadge from "@/components/StatusBadge";
import StageBadge from "@/components/StageBadge";

export default function ProfileSkillsCard({
  data,
  mode = "view",
  onEdit,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-5 border space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Profile & Skills</h2>

        {mode === "edit" && (
          <button
            onClick={onEdit}
            className="text-sm px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Edit
          </button>
        )}
      </div>

      {/* Status + Basic Info */}
      <div className="flex flex-wrap gap-3 items-center">
        <StatusBadge status={data.status} />
        <StageBadge stage={data.stage} />

        <span className="text-sm text-gray-600">
          Bench Start:{" "}
          <span className="font-medium text-gray-800">
            {data.benchStartDate}
          </span>
        </span>

        <span className="text-sm text-gray-600">
          Experience:{" "}
          <span className="font-medium text-gray-800">
            {data.experience} yrs
          </span>
        </span>

        <span className="text-sm text-gray-600">
          Last Customer:{" "}
          <span className="font-medium text-gray-800">
            {data.lastCustomer || "N/A"}
          </span>
        </span>
      </div>

      {/* Skills */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">
          Skills & Tech Stack
        </h3>

        <div className="flex flex-wrap gap-2">
          {data.skills?.map((skill, idx) => (
            <span
              key={idx}
              className="px-3 py-1 text-xs rounded-full bg-gray-100 border"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-1">
          Comments
        </h3>

        <p className="text-sm text-gray-600 leading-relaxed">
          {data.comments || "No comments available"}
        </p>
      </div>
    </div>
  );
}