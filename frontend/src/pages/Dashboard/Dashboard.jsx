import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { supabase } from "../../supabase";
import { useEffect, useState } from "react";
import axios from "axios";

import Layout from "../../components/Layout/Layout";
import DashboardCard from "../../components/DashboardCard/DashboardCard";


export default function Dashboard() {

  // ----------------------------------
  // Dashboard Stats
  // ----------------------------------

  const [stats, setStats] = useState({

    total_candidates: 0,

    total_jobs: 0,

    shortlisted: 0,

    review: 0,

    rejected: 0,

    average_ats_score: 0

  });


  // ----------------------------------
  // Job Statistics
  // ----------------------------------

  const [jobStats, setJobStats] = useState([]);


  // ----------------------------------
  // Chart Colors
  // ----------------------------------

  const jobColors = [
    "#2563eb",
    "#16a34a",
    "#f97316",
    "#9333ea",
    "#dc2626",
    "#0891b2"
  ];


  const COLORS = [
    "#22c55e",
    "#0890ea",
    "#ef4444"
  ];


  // ----------------------------------
  // Fetch Dashboard Data
  // ----------------------------------

  useEffect(() => {

    fetchStats();

  }, []);


  // ----------------------------------
  // API Call
  // ----------------------------------

  
const fetchStats = async () => {
  try {
    // Fetch jobs
    const { data: jobs, error: jobsError } = await supabase
      .from("jobs")
      .select("id, title, department, created_at")
      .order("created_at", { ascending: false });

    if (jobsError) throw jobsError;

    // Fetch candidates
    const { data: candidates, error: candidatesError } = await supabase
      .from("candidates")
      .select("id, name, job, status, ats_score");

    if (candidatesError) throw candidatesError;

    console.log("SUPABASE JOBS:", jobs);
    console.log("SUPABASE CANDIDATES:", candidates);

    // Calculate candidate status counts
    const shortlisted = candidates.filter(
      (c) => (c.status || "").toLowerCase() === "shortlisted"
    ).length;

    const rejected = candidates.filter(
      (c) => (c.status || "").toLowerCase() === "rejected"
    ).length;

    const review = candidates.length - shortlisted - rejected;

    // Update dashboard statistics
    setStats((previousStats) => ({
      ...previousStats,
      total_candidates: candidates.length,
      total_jobs: jobs.length,
      shortlisted,
      review,
      rejected,
    }));

    // Calculate applicants for each job
    setJobStats(
      jobs.map((job) => ({
        job: job.title,
        applicants: candidates.filter(
          (candidate) =>
            (candidate.job || "").trim().toLowerCase() ===
            job.title.trim().toLowerCase()
        ).length,
      }))
    );

  } catch (error) {
    console.error("Dashboard Error:", error);
  }
};



  // ----------------------------------
  // Pie Chart Data
  // ----------------------------------

  const pieData = [

    {
      name: "Shortlisted",
      value: stats.shortlisted
    },

    {
      name: "Pending",
      value: stats.review
    },

    {
      name: "Rejected",
      value: stats.rejected
    }

  ];


  // ----------------------------------
  // UI
  // ----------------------------------

  return (

    <Layout>

      {/* -------------------------------- */}
      {/* PAGE TITLE */}
      {/* -------------------------------- */}

      {/* RECRUITER PAGE HEADER */}

<div className="mb-10 text-center py-8">
  <h1 className="text-5xl md:text-6xl font-extrabold tracking-widest text-blue-700">
    RECRUITER
  </h1>

  <p className="text-gray-500 mt-3 text-lg">
    Recruitment Management Dashboard
  </p>

  <div className="w-24 h-1 bg-blue-600 rounded-full mx-auto mt-5"></div>
</div>


      {/* -------------------------------- */}
      {/* KPI CARDS */}
      {/* -------------------------------- */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        <DashboardCard
          title="Total Candidates"
          value={stats.total_candidates}
        />


        <DashboardCard
          title="Shortlisted"
          value={stats.shortlisted}
        />


        <DashboardCard
          title="Pending Review"
          value={stats.review}
        />


        <DashboardCard
          title="Rejected"
          value={stats.rejected}
        />

      </div>


      {/* -------------------------------- */}
      {/* CHART SECTION */}
      {/* -------------------------------- */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">


        {/* ================================== */}
        {/* JOB APPLICATIONS BAR CHART */}
        {/* ================================== */}

        <div className="bg-white rounded-xl shadow-lg p-8">

          <h2 className="text-2xl font-bold mb-6">

            💼 Jobs & Applicants

          </h2>


          <div className="h-[450px]">

            {jobStats.length === 0 ? (

              <div className="flex items-center justify-center h-full text-gray-500">

                No job application data available.

              </div>

            ) : (

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={jobStats}
                  margin={{
                    top: 20,
                    right: 20,
                    left: 10,
                    bottom: 60
                  }}
                >

                  <XAxis
                    dataKey="job"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                  />

                  <YAxis
                    allowDecimals={false}
                  />

                  <Tooltip />


                  <Bar
                    dataKey="applicants"
                    barSize={50}
                  >

                    {jobStats.map(
                      (entry, index) => (

                        <Cell
                          key={`cell-${index}`}
                          fill={
                            jobColors[
                              index %
                              jobColors.length
                            ]
                          }
                        />

                      )
                    )}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            )}

          </div>

        </div>


        {/* ================================== */}
        {/* PIE CHART */}
        {/* ================================== */}

        <div className="bg-white rounded-xl shadow-lg p-8">

          <h2 className="text-2xl font-bold mb-6">

            Candidate Status Distribution

          </h2>


          <div className="h-[450px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={150}
                  label
                >

                  {pieData.map(
                    (entry, index) => (

                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index]}
                      />

                    )
                  )}

                </Pie>


                <Tooltip />


                <Legend />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>


      </div>

    </Layout>

  );

}