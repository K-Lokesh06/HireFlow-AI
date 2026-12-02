import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  FileText,
  BrainCircuit,
  Settings,
  Sparkles,
  ChevronRight,
  CircleHelp,
} from "lucide-react";

const recruiterLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/candidates", label: "Candidates", icon: Users },
  { to: "/jobs", label: "Job openings", icon: BriefcaseBusiness },
  { to: "/applications", label: "Applications", icon: FileText },
];

const candidateLinks = [
  { to: "/candidate-dashboard", label: "My overview", icon: LayoutDashboard },
  { to: "/resume-upload", label: "My resume", icon: FileText },
  { to: "/ai-analysis", label: "Resume insights", icon: BrainCircuit },
];

export default function Sidebar({ onNavigate }) {
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();
  const role = user?.role?.toLowerCase();
  const isCandidate = role === "candidate";
  const links = isCandidate ? candidateLinks : recruiterLinks;
  const location = useLocation();

  const linkClass = ({ isActive }) =>
    `hf-nav-link${isActive ? " is-active" : ""}`;

  return (
    <aside className="hf-sidebar">
      <div className="hf-brand-wrap">
        <div className="hf-brand-mark"><Sparkles size={19} strokeWidth={2.2} /></div>
        <div className="hf-brand-copy">
          <span className="hf-brand-name">hireflow<span>AI</span></span>
          <span className="hf-brand-caption">TALENT, IN MOTION</span>
        </div>
      </div>

      <div className="hf-workspace">
        <span className="hf-workspace-dot" />
        <span>{isCandidate ? "Candidate space" : "Talent workspace"}</span>
        <ChevronRight size={14} />
      </div>

      <nav className="hf-sidebar-nav" aria-label="Main navigation">
        <p className="hf-nav-heading">WORKSPACE</p>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end className={linkClass} onClick={onNavigate}>
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {location.pathname === to && <span className="hf-active-indicator" />}
          </NavLink>
        ))}

        <p className="hf-nav-heading hf-nav-heading-spaced">PREFERENCES</p>
        <NavLink to="/settings" className={linkClass} onClick={onNavigate}>
          <Settings size={18} strokeWidth={1.8} />
          <span>Settings</span>
        </NavLink>
      </nav>

      <div className="hf-sidebar-bottom">
        <div className="hf-help-card">
          <div className="hf-help-icon"><CircleHelp size={17} /></div>
          <div>
            <strong>Need a hand?</strong>
            <span>Explore your workspace</span>
          </div>
        </div>
        <div className="hf-sidebar-footer">© 2026 HireFlow AI</div>
      </div>
    </aside>
  );
}
