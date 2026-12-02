
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout/layout";
import CreateJobModal from "../../components/CreateJobModal/CreateJobModal";
import { supabase } from "../../supabase";

import { Briefcase, Users, Sparkles } from "lucide-react";

export default function Jobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [openModal, setOpenModal] = useState(false);

  // Fetch Jobs from Supabase
  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setJobs(
        data.map((job) => ({
          ...job,
          applicants: 0,
          shortlisted: 0,
          review: 0,
          rejected: 0,
          status: "Active",
        }))
      );

      console.log("JOBS FETCHED:", data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      alert(error.message || "Unable to fetch jobs.");
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Delete Job from Supabase
  const deleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please login first.");
      }

      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", jobId)
        .eq("user_id", userData.user.id);

      if (error) throw error;

      alert("Job Deleted Successfully");

      fetchJobs();
    } catch (error) {
      console.error("DELETE JOB ERROR:", error);
      alert(error.message || "Unable to delete job.");
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-blue-600">
            Jobs
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your open recruitment positions
          </p>
        </div>

        <button
          onClick={() => setOpenModal(true)}
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          + Create New Job
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition"
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Briefcase className="text-blue-600" />
              </div>

              <h2 className="text-xl font-bold">
                {job.title}
              </h2>
            </div>

            <p className="text-gray-500 mt-4">
              Department:
              <span className="font-semibold text-gray-700">
                {" "}{job.department}
              </span>
            </p>

            <p className="mt-3">
              <span className="font-semibold">Skills:</span>
              {" "}
              {Array.isArray(job.skills)
                ? job.skills.join(", ")
                : job.skills}
            </p>

            <p className="mt-3">
              <span className="font-semibold">Experience:</span>
              {" "}
              {job.experience}
            </p>

            <div className="mt-6">
              <div className="flex items-center gap-2">
                <Users size={18} />
                <span>{job.applicants} Applicants</span>
              </div>

              <div className="mt-3 space-y-1 text-sm">
                <p className="text-green-600">
                  ✅ Shortlisted: {job.shortlisted}
                </p>

                <p className="text-yellow-600">
                  🟡 Review: {job.review}
                </p>

                <p className="text-red-600">
                  ❌ Rejected: {job.rejected}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-green-600 font-bold mt-5">
              <Sparkles size={18} />
              {job.status}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  navigate(`/applications/${job.title}`);
                }}
                className="flex-1 border border-blue-600 text-blue-600 py-2 rounded-lg hover:bg-blue-600 hover:text-white"
              >
                View Applications
              </button>

              <button
                onClick={() => deleteJob(job.id)}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <CreateJobModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        onJobCreated={fetchJobs}
      />
    </Layout>
  );
}
