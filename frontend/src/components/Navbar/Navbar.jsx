import { useEffect, useState } from "react";
import { Bell, Search, Menu, ChevronDown, LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  const displayName = user?.name || "Welcome";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

  return (
    <header className="hf-topbar">
      <div className="hf-topbar-left">
        <button className="hf-icon-button hf-menu-button" onClick={onMenuClick} aria-label="Open navigation">
          <Menu size={20} />
        </button>
        <div className="hf-search-wrap">
          <Search size={17} />
          <input type="search" placeholder="Search your workspace" aria-label="Search your workspace" />
          <kbd>⌘ K</kbd>
        </div>
      </div>

      <div className="hf-topbar-actions">
        <span className="hf-topbar-date">Your workspace</span>
        <button className="hf-icon-button hf-notification-button" aria-label="Notifications" title="Notifications">
          <Bell size={19} />
          <span className="hf-notification-dot" />
        </button>
        <div className="hf-user-menu-wrap">
          <button className="hf-user-menu" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
            <span className="hf-avatar">{initials}</span>
            <span className="hf-user-meta">
              <strong>{displayName}</strong>
              <small>{user?.role || "Member"}</small>
            </span>
            <ChevronDown size={16} className="hf-user-chevron" />
          </button>
          {menuOpen && (
            <div className="hf-user-dropdown">
              <button onClick={() => { setMenuOpen(false); navigate("/settings"); }}>
                <UserRound size={16} /> Account settings
              </button>
              <button onClick={handleLogout} className="hf-logout-option">
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
