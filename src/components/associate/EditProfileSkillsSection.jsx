import { useState } from "react";

export default function EditProfileSkillsSection({ associate }) {
  const [form, setForm] = useState({
    experience: associate.experience ?? 0,
    lastCustomer: associate.lastCustomer ?? "",
    comments: associate.comments ?? "",
    skills: Array.isArray(associate.skills)
      ? associate.skills.join(", ")
      : associate.skills || "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white rounded-xl shadow border p-6 space-y-5">

      <h2 className="text-lg font-semibold">
        Edit Profile & Skills
      </h2>

      {/* EXPERIENCE */}
      <div>
        <label className="text-sm text-gray-500">Experience</label>
        <input
          name="experience"
          value={form.experience}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-2"
        />
      </div>

      {/* LAST CUSTOMER */}
      <div>
        <label className="text-sm text-gray-500">Last Customer</label>
        <input
          name="lastCustomer"
          value={form.lastCustomer}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-2"
        />
      </div>

      {/* SKILLS */}
      <div>
        <label className="text-sm text-gray-500">
          Skills (comma separated)
        </label>
        <input
          name="skills"
          value={form.skills}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-2"
        />
      </div>

      {/* COMMENTS */}
      <div>
        <label className="text-sm text-gray-500">Comments</label>
        <textarea
          name="comments"
          value={form.comments}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-2"
        />
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex gap-3">
        <button className="px-4 py-2 bg-green-600 text-white rounded-lg">
          Save
        </button>

        <button className="px-4 py-2 border rounded-lg">
          Reset
        </button>
      </div>

    </div>
  );
}