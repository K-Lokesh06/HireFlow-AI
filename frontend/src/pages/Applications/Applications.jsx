
import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout/Layout";

export default function Applications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  
const fetchApplications = async () => {
  try {
    setError("");

    const { data, error } = await supabase
      .from("candidates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    console.log("SUPABASE APPLICATIONS:", data);

    setApplications(data || []);

  } catch (err) {
    console.error("Applications Error:", err);
    setError(err.message || "Unable to load applications.");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchApplications();
  }, []);

  
const updateStatus = async (candidateId, status) => {
  try {
    setUpdatingId(candidateId);
    setError("");

    const { error } = await supabase
      .from("candidates")
      .update({ status })
      .eq("id", candidateId);

    if (error) throw error;

    await fetchApplications();

  } catch (err) {
    console.error("Status Update Error:", err);
    setError(err.message || "Unable to update status.");
  } finally {
    setUpdatingId(null);
  }
};


  const statusStyle = (status) => {
    const styles = {
      Applied: "bg-blue-100 text-blue-700",
      Shortlisted: "bg-green-100 text-green-700",
      Review: "bg-yellow-100 text-yellow-700",
      Rejected: "bg-red-100 text-red-700",
      "Interview Scheduled": "bg-purple-100 text-purple-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Applications
          </h1>
          <p className="text-gray-500 mt-2">
            Review candidates and manage their application status.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border p-5">
            <p className="text-gray-500 text-sm">Total Applications</p>
            <h2 className="text-3xl font-bold mt-2">{applications.length}</h2>
          </div>

          <div className="bg-white rounded-xl border p-5">
            <p className="text-gray-500 text-sm">Shortlisted</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {applications.filter(a => a.status === "Shortlisted").length}
            </h2>
          </div>

          <div className="bg-white rounded-xl border p-5">
            <p className="text-gray-500 text-sm">Under Review</p>
            <h2 className="text-3xl font-bold text-yellow-600 mt-2">
              {applications.filter(a => a.status === "Review").length}
            </h2>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border p-8 text-center">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No applications found
            </h2>
            <p className="text-gray-500 mt-2">
              Applications will appear here when candidates upload their resumes.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((candidate) => (
              <div
                key={candidate.id}
                className="bg-white rounded-xl border p-6 shadow-sm"
              >
                <div className="flex flex-col md:flex-row md:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {candidate.name}
                    </h2>
                    <p className="text-gray-500 mt-1">{candidate.email}</p>
                    <p className="text-gray-500">{candidate.phone}</p>
                    <p className="mt-3 text-gray-700">
                      Applied for: <b>{candidate.job}</b>
                    </p>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-3">
                    <span className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full font-semibold">
                      {candidate.ats_score ?? 0}% ATS
                    </span>

                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusStyle(candidate.status)}`}>
                      {candidate.status || "Applied"}
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(Array.isArray(candidate.skills) ? candidate.skills : []).map((skill, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate(`/candidate-profile/${candidate.id}`)}
                    className="bg-gray-900 text-white px-5 py-2 rounded-lg hover:bg-gray-700"
                  >
                    View Profile
                  </button>

                  <button
                    onClick={() => updateStatus(candidate.id, "Shortlisted")}
                    disabled={updatingId === candidate.id || candidate.status === "Shortlisted"}
                    className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    Shortlist
                  </button>

                  <button
                    onClick={() => updateStatus(candidate.id, "Review")}
                    disabled={updatingId === candidate.id || candidate.status === "Review"}
                    className="bg-yellow-500 text-white px-5 py-2 rounded-lg hover:bg-yellow-600 disabled:opacity-50"
                  >
                    Review
                  </button>

                  <button
                    onClick={() => updateStatus(candidate.id, "Rejected")}
                    disabled={updatingId === candidate.id || candidate.status === "Rejected"}
                    className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>

                {updatingId === candidate.id && (
                  <p className="text-sm text-gray-500 mt-3">
                    Updating application...
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
