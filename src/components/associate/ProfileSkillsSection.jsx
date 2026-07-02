export default function ProfileSkillsSection({ associate }) {
  // ✅ ALWAYS DEFINE THIS FIRST
  const skillsArray = Array.isArray(associate?.skills)
    ? associate.skills
    : typeof associate?.skills === "string"
    ? associate.skills.split(",").map(s => s.trim())
    : [];

  return (
    <div className="bg-white rounded-xl shadow border p-6 space-y-5">

      {/* Title */}
      <h2 className="text-lg font-semibold">
        Profile & Skills
      </h2>

      {/* ================= BASIC INFO ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">

        <div>
          <p className="text-gray-500">Status</p>
          <p className="font-medium">
            {associate?.status ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-gray-500">Bench Start Date</p>
          <p className="font-medium">
            {associate?.benchStartDate ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-gray-500">Last Customer</p>
          <p className="font-medium">
            {associate?.lastCustomer ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-gray-500">Experience</p>
          <p className="font-medium">
            {associate?.experience ?? 0} yrs
          </p>
        </div>

      </div>

      {/* ================= SKILLS ================= */}
      <div>
        <p className="text-sm text-gray-500 mb-2">
          Skills & Tech Stack
        </p>

        <div className="flex flex-wrap gap-2">
          {skillsArray.map((skill, idx) => (
            <span
              key={idx}
              className="px-3 py-1 text-xs rounded-full bg-gray-100 border"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* ================= COMMENTS ================= */}
      <div>
        <p className="text-sm text-gray-500 mb-1">
          Comments
        </p>

        <p className="text-sm text-gray-700">
          {associate?.comments || "No comments available"}
        </p>
      </div>

    </div>
  );
}