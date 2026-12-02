import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import Dashboard from "./pages/Dashboard/Dashboard";
import CandidateDashboard from "./pages/CandidateDashboard/CandidateDashboard";
import ResumeUpload from "./pages/ResumeUpload/ResumeUpload";
import AIAnalysis from "./pages/AIAnalysis/AIAnalysis";
import Jobs from "./pages/Jobs/Jobs";
import Candidates from "./pages/Candidates/Candidates";
import Applications from "./pages/Applications/Applications";
import CandidateProfile from "./pages/CandidateProfile/CandidateProfile";
import JobDescription from "./pages/JobDescription/JobDescription";
import Settings from "./pages/Settings/Settings";

// -----------------------------
// Get Logged-in User
// -----------------------------
const getUser = () => {
  return JSON.parse(localStorage.getItem("user"));
};

// -----------------------------
// Recruiter/Admin Route
// -----------------------------
const RecruiterRoute = ({ children }) => {
  const user = getUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const role = user.role.toLowerCase();

  if (role === "admin" || role === "recruiter") {
    return children;
  }

  return <Navigate to="/candidate-dashboard" replace />;
};

// -----------------------------
// Candidate Route
// -----------------------------
const CandidateRoute = ({ children }) => {
  const user = getUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const role = user.role.toLowerCase();

  if (role === "candidate") {
    return children;
  }

  return <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Recruiter */}
        <Route
          path="/dashboard"
          element={
            <RecruiterRoute>
              <Dashboard />
            </RecruiterRoute>
          }
        />

        <Route
          path="/candidates"
          element={
            <RecruiterRoute>
              <Candidates />
            </RecruiterRoute>
          }
        />

        <Route
          path="/jobs"
          element={
            <RecruiterRoute>
              <Jobs />
            </RecruiterRoute>
          }
        />

        <Route
          path="/applications"
          element={
            <RecruiterRoute>
              <Applications />
            </RecruiterRoute>
          }
        />

        <Route
  path="/candidate-profile/:id"
  element={
    <RecruiterRoute>
      <CandidateProfile />
    </RecruiterRoute>
  }
/>

        <Route
          path="/create-job"
          element={
            <RecruiterRoute>
              <JobDescription />
            </RecruiterRoute>
          }
        />

        {/* Candidate */}
        <Route
          path="/candidate-dashboard"
          element={
            <CandidateRoute>
              <CandidateDashboard />
            </CandidateRoute>
          }
        />

        <Route
          path="/resume-upload"
          element={
            <CandidateRoute>
              <ResumeUpload />
            </CandidateRoute>
          }
        />

        <Route
          path="/ai-analysis"
          element={
            <CandidateRoute>
              <AIAnalysis />
            </CandidateRoute>
          }
        />

        {/* Common */}
        <Route path="/settings" element={<Settings />} />

        {/* Invalid Route */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}