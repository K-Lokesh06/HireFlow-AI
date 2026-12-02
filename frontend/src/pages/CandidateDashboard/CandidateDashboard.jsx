import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import Layout from "../../components/Layout/Layout";

export default function CandidateDashboard() {
  const [dashboard, setDashboard] = useState({
    candidate_id: null,
    candidate_name: "",
    email: "",
    total_jobs: 0,
    jobs_applied: 0,
    under_review: 0,
    interviews: 0,
    jobs: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applications, setApplications] = useState([]);
  
useEffect(() => {
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      // Get authenticated Supabase candidate
const {
    data: { user: authUser },
    error: authError
} = await supabase.auth.getUser();

if (authError || !authUser) {
    throw new Error("Please login again.");
}

const storedUser = localStorage.getItem("user");
const user = storedUser ? JSON.parse(storedUser) : {};

      // Fetch available jobs from Supabase
      const { data: jobs, error: jobsError } = await supabase
        .from("jobs")
        .select("id, title, department, skills, experience, created_at")
        .order("created_at", { ascending: false });

      if (jobsError) throw jobsError;

      console.log("CANDIDATE SUPABASE JOBS:", jobs);
      // Fetch this candidate's applications
const { data: candidateApplications, error: applicationsError } =
  await supabase
    .from("candidates")
    .select("*")
    .eq("user_id", authUser.id);

if (applicationsError) throw applicationsError;

console.log("MY APPLICATIONS:", candidateApplications);

setApplications(candidateApplications || []);
      // Update dashboard
setDashboard({
    candidate_id: authUser.id,
    candidate_name: user.name || "Candidate",
    email: authUser.email || "",
    total_jobs: jobs.length,
    jobs_applied: candidateApplications.length,

under_review: candidateApplications.filter(
  (a) => ["review", "under review"].includes(
    (a.status || "").toLowerCase()
  )
).length,

interviews: candidateApplications.filter(
  (a) => a.status === "Interview Scheduled"
).length,

        jobs: jobs.map((job) => ({
          ...job,
          applicants: 0,
          status: "Active",
        })),
      });

    } catch (error) {
      console.error("Candidate Dashboard Error:", error);

      setError(
        error.message || "Unable to load candidate dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboard();
}, []);


  // ----------------------------------
  // Loading Screen
  // ----------------------------------

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto"></div>

            <p className="mt-4 text-gray-600">
              Loading Candidate Dashboard...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // ----------------------------------
  // Error Screen
  // ----------------------------------

  if (error) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto mt-10">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <h2 className="text-xl font-bold text-red-700">
              Unable to Load Dashboard
            </h2>

            <p className="text-red-600 mt-2">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>

      {/* CANDIDATE PAGE HEADER */}

<div className="mb-10 text-center py-8">
  <h1 className="text-5xl md:text-6xl font-extrabold tracking-widest text-blue-700">
    CANDIDATE
  </h1>

  <p className="text-gray-500 mt-3 text-lg">
    Welcome back,{" "}
    <span className="font-semibold text-gray-800">
      {dashboard.candidate_name || "Candidate"}
    </span>
  </p>

  {dashboard.email && (
    <p className="text-sm text-gray-500 mt-1">
      {dashboard.email}
    </p>
  )}

  <div className="w-24 h-1 bg-blue-600 rounded-full mx-auto mt-5"></div>
</div>


      {/* ----------------------------------
          KPI CARDS
      ---------------------------------- */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">



        {/* Available Jobs */}

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">

          <h2 className="text-gray-500 font-medium">
            Available Jobs
          </h2>

          <h1 className="text-5xl font-bold text-blue-600 mt-3">
            {dashboard.total_jobs}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Jobs currently available
          </p>

        </div>


        {/* Jobs Applied */}

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">

          <h2 className="text-gray-500 font-medium">
            Jobs Applied
          </h2>

          <h1 className="text-5xl font-bold text-green-600 mt-3">
            {dashboard.jobs_applied}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Applications submitted
          </p>

        </div>


        {/* Under Review */}

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">

          <h2 className="text-gray-500 font-medium">
            Under Review
          </h2>

          <h1 className="text-5xl font-bold text-yellow-500 mt-3">
            {dashboard.under_review}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Applications being reviewed
          </p>

        </div>


        {/* Interviews */}

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">

          <h2 className="text-gray-500 font-medium">
            Interviews
          </h2>

          <h1 className="text-5xl font-bold text-purple-600 mt-3">
            {dashboard.interviews}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Interviews scheduled
          </p>

        </div>

      </div>


      {/* ----------------------------------
          AVAILABLE JOBS
      ---------------------------------- */}

      <div className="mt-10">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h2 className="text-3xl font-bold text-gray-800">
              💼 Available Jobs
            </h2>

            <p className="text-gray-500 mt-1">
              Explore opportunities and apply for suitable positions.
            </p>

          </div>

          <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-semibold">
            {dashboard.jobs.length} Jobs
          </div>

        </div>


        {/* ----------------------------------
            NO JOBS
        ---------------------------------- */}

        {dashboard.jobs.length === 0 ? (

          <div className="bg-white rounded-xl shadow-lg p-10 text-center">

            <div className="text-5xl mb-4">
              💼
            </div>

            <h3 className="text-2xl font-bold text-gray-800">
              No Jobs Available
            </h3>

            <p className="text-gray-500 mt-2">
              There are currently no job openings available.
            </p>

          </div>

        ) : (

          /* ----------------------------------
             JOB CARDS
          ---------------------------------- */

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {dashboard.jobs.map((job) => (

              <div
                key={job.id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition duration-300 border border-gray-100"
              >

                {/* Job Title */}

                <h2 className="text-2xl font-bold text-blue-700">
                  {job.title || "Job Position"}
                </h2>


                {/* Department */}

                <p className="mt-4 text-gray-700">

                  <span className="font-semibold">
                    🏢 Department:
                  </span>{" "}

                  {job.department || "Not specified"}

                </p>


                {/* Experience */}

                <p className="mt-2 text-gray-700">

                  <span className="font-semibold">
                    💼 Experience:
                  </span>{" "}

                  {job.experience || "Not specified"}

                </p>


                {/* Applicants */}

                <p className="mt-2 text-gray-700">

                  <span className="font-semibold">
                    👥 Applicants:
                  </span>{" "}

                  {job.applicants ?? 0}

                </p>


                {/* Status */}

                <p className="mt-2 text-gray-700">

                  <span className="font-semibold">
                    🟢 Status:
                  </span>{" "}

                  <span
                    className={
                      job.status?.toLowerCase() === "active"
                        ? "text-green-600 font-semibold"
                        : "text-gray-600"
                    }
                  >
                    {job.status || "Active"}
                  </span>

                </p>


                {/* Apply Button */}

                <button
                  onClick={() => {
                    alert(
                      `Application for ${
                        job.title || "this job"
                      } will be implemented next.`
                    );
                  }}
                  className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  🚀 Apply Now
                </button>

              </div>

            ))}

          </div>

        )}

      </div>

    </Layout>
  );
}