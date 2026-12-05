import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  BarChart3,
  Bell,
  BookOpenCheck,
  Boxes,
  ChevronDown,
  ChevronsLeft,
  CircleDollarSign,
  ClipboardCheck,
  Database,
  FileBarChart,
  Gauge,
  LayoutDashboard,
  Leaf,
  Menu,
  PackagePlus,
  LogOut,
  Search,
  Settings,
  ShieldCheck,
  Store,
  UserRound,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import type { Role } from "../types";
import { roleMeta } from "../data/mockData";
import { useApp } from "../app/context";
import { Logo } from "./ui";

type NavItem = { label: string; path: string; icon: typeof LayoutDashboard };

const shared = {
  dashboard: { label: "Dashboard", path: "dashboard", icon: LayoutDashboard },
  batches: { label: "Harvest Batches", path: "batches", icon: Boxes },
  storage: { label: "Storage Information", path: "storage", icon: Warehouse },
  risk: { label: "Risk Assessment", path: "risk", icon: ShieldCheck },
  market: { label: "Market Intelligence", path: "market", icon: BarChart3 },
  comparison: { label: "Market Comparison", path: "comparison", icon: Store },
  decisions: { label: "Selling Decisions", path: "decisions", icon: CircleDollarSign },
  reports: { label: "Reports", path: "reports", icon: FileBarChart },
  profile: { label: "Profile", path: "profile", icon: UserRound },
};

const nav: Record<Role, NavItem[]> = {
  farmer: [
    shared.dashboard,
    { ...shared.batches, label: "My Harvest Batches" },
    { label: "Register Batch", path: "register-batch", icon: PackagePlus },
    shared.storage,
    shared.risk,
    shared.market,
    shared.comparison,
    { label: "Price Forecast", path: "forecast", icon: Gauge },
    shared.decisions,
    { label: "Decision History", path: "decision-history", icon: ClipboardCheck },
    shared.reports,
    shared.profile,
  ],
  cooperative: [
    shared.dashboard,
    { ...shared.batches, label: "Cooperative Batches" },
    { label: "Register Batch", path: "register-batch", icon: PackagePlus },
    { label: "Members", path: "members", icon: Users },
    shared.storage,
    { ...shared.risk, label: "Risk Overview" },
    shared.market,
    shared.comparison,
    { label: "Market Offers", path: "offers", icon: Store },
    shared.decisions,
    shared.reports,
    shared.profile,
  ],
  extension: [
    shared.dashboard,
    { label: "Assigned Farmers", path: "farmers", icon: Users },
    { ...shared.batches, label: "Harvest Monitoring" },
    { ...shared.risk, label: "Risk Overview" },
    shared.storage,
    shared.market,
    { label: "Advisory Records", path: "advisories", icon: BookOpenCheck },
    shared.reports,
    shared.profile,
  ],
  admin: [
    shared.dashboard,
    { label: "Users", path: "users", icon: Users },
    { label: "Roles", path: "roles", icon: UserRound },
    { label: "Crops", path: "crops", icon: Leaf },
    { label: "Markets", path: "markets", icon: Store },
    { label: "Market Prices", path: "market", icon: BarChart3 },
    { label: "Market Offers", path: "offers", icon: CircleDollarSign },
    { label: "Data Sources", path: "data-sources", icon: Database },
    { label: "Data Quality", path: "data-quality", icon: ShieldCheck },
    shared.reports,
    { label: "Settings", path: "settings", icon: Settings },
  ],
};

export function AppShell() {
  const { role, toast } = useApp();
  const meta = roleMeta[role];
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const current = nav[role].find((item) => location.pathname.includes(`/app/${item.path}`));
  // The mobile drawer always shows full labels, even if the desktop sidebar was collapsed.
  const compact = collapsed && !mobileOpen;

  const logout = () => {
    localStorage.removeItem("agrisense-role");
    setProfileOpen(false);
    setMobileOpen(false);
    navigate("/login");
  };
  const searchItems = nav[role]
    .filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase()))
    .slice(0, 5);
  const openSearchResult = (path: string) => {
    navigate(`/app/${path}`);
    setSearchQuery("");
  };

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${compact ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-head">
          <Logo compact={compact} light />
          <button
            className="mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label={`${meta.label} navigation`}>
          {!compact && <div className="nav-label">Workspace</div>}
          {nav[role].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={`/app/${item.path}`}
                onClick={() => setMobileOpen(false)}
                title={item.label}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronsLeft size={18} />
            <span>Collapse sidebar</span>
          </button>
          <button className="sidebar-logout" onClick={logout} title="Logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
          {!compact && (
            <div className="demo-tag">
              Frontend demonstration
              <br />
              <span>Illustrative information</span>
            </div>
          )}
        </div>
      </aside>

      <div className={`app-main ${collapsed ? "expanded" : ""}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumbs">
              <span>AgriSense</span>
              <b>/</b>
              <strong>{current?.label || "Workspace"}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="top-search-wrap">
              <label className="top-search">
                <Search size={17} />
                <input
                  aria-label="Search navigation"
                  placeholder="Search pages..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && searchItems[0])
                      openSearchResult(searchItems[0].path);
                  }}
                />
              </label>
              {searchQuery && (
                <div className="search-results">
                  {searchItems.length ? (
                    searchItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button key={item.path} onClick={() => openSearchResult(item.path)}>
                          <Icon size={15} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })
                  ) : (
                    <span>No matching pages</span>
                  )}
                </div>
              )}
            </div>
            <div className="popover-wrap">
              <button
                className="icon-button"
                onClick={() => {
                  setNotifications(!notifications);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifications}
              >
                <Bell size={19} />
                <i />
              </button>
              {notifications && (
                <div className="popover notifications">
                  <div className="popover-title">
                    Notifications <span>3 new</span>
                  </div>
                  <div className="notification">
                    <i className="red" />
                    <div>
                      <b>Batch needs attention</b>
                      <p>HB-2025-039 has elevated storage-condition risk.</p>
                      <span>18 min ago</span>
                    </div>
                  </div>
                  <div className="notification">
                    <i className="amber" />
                    <div>
                      <b>Storage record incomplete</b>
                      <p>Temperature is missing for one active batch.</p>
                      <span>2 hours ago</span>
                    </div>
                  </div>
                  <div className="notification">
                    <i />
                    <div>
                      <b>Market data updated</b>
                      <p>New illustrative tomato records were added.</p>
                      <span>Today</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="popover-wrap">
              <button
                className="profile-button"
                aria-label="Account menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifications(false);
                }}
              >
                <span>
                  {meta.name
                    .split(" ")
                    .map((v) => v[0])
                    .join("")}
                </span>
                <div>
                  <b>{meta.name.split(" ")[0]}</b>
                  <small>{meta.label}</small>
                </div>
                <ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="popover role-menu">
                  <div className="profile-menu-summary">
                    <span>
                      {meta.name
                        .split(" ")
                        .map((v) => v[0])
                        .join("")}
                    </span>
                    <div>
                      <b>{meta.name}</b>
                      <small>
                        {meta.label} · {meta.location}
                      </small>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigate("/app/profile");
                      setProfileOpen(false);
                    }}
                  >
                    <span>
                      <UserRound size={15} />
                    </span>
                    <div>
                      <b>My profile</b>
                      <small>View and edit account preferences</small>
                    </div>
                  </button>
                  <button className="menu-logout" onClick={logout}>
                    <span>
                      <LogOut size={15} />
                    </span>
                    <div>
                      <b>Logout</b>
                      <small>Return to demonstration login</small>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
      {toast && (
        <div className="toast">
          <ClipboardCheck size={18} />
          {toast}
        </div>
      )}
    </div>
  );
}
