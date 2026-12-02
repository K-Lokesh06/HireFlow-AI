import { useState } from "react";
import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="hf-app-shell">
      {sidebarOpen && (
        <button
          className="hf-mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className={`hf-sidebar-container${sidebarOpen ? " is-open" : ""}`}>
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>
      <div className="hf-main-column">
        <Navbar onMenuClick={() => setSidebarOpen((open) => !open)} />
        <main className="hf-page-content">{children}</main>
        <footer className="hf-page-footer">
          <span>© 2026 HireFlow AI</span>
          <span>Built for better hiring decisions</span>
        </footer>
      </div>
    </div>
  );
}
