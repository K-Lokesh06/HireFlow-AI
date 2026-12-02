
import { useState } from "react";
import { X } from "lucide-react";
import { supabase } from "../../supabase";

export default function CreateJobModal({
  open,
  onClose,
  onJobCreated,
}) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !department.trim() ||
        !skills.trim() || !experience.trim()) {
      alert("Please fill all fields.");
      return;
    }

    try {
      setLoading(true);

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please login first.");
      }

      const userId = userData.user.id;

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .single();

      if (profileError) throw profileError;

      if (profile.role !== "Recruiter") {
        throw new Error("Only recruiters can create jobs.");
      }

      const { error } = await supabase
        .from("jobs")
        .insert([
          {
            title: title.trim(),
            department: department.trim(),
            skills: skills.trim(),
            experience: experience.trim(),
            user_id: userId,
          },
        ]);

      if (error) throw error;

      alert("Job created successfully!");

      setTitle("");
      setDepartment("");
      setSkills("");
      setExperience("");

      if (onJobCreated) {
        onJobCreated();
      }

      onClose();

    } catch (error) {
      console.error("CREATE JOB ERROR:", error);
      alert(error.message || "Failed to create job.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-xl p-6">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            Create New Job
          </h2>

          <button onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            placeholder="Job Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />

          <input
            type="text"
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />

          <input
            type="text"
            placeholder="Skills (comma separated)"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />

          <input
            type="text"
            placeholder="Experience"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Creating Job..." : "Create Job"}
          </button>

        </form>
      </div>
    </div>
  );
}
