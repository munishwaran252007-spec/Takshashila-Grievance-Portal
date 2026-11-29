import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = ({ title, subtitle, navItems, activeTab, onTabChange, children }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNavClick = (id) => {
    onTabChange(id);
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand__logo-wrap">
            <img
              src="/takshashila-logo.jpeg"
              alt="Takshashila University"
              className="sidebar-brand__logo"
            />
          </div>
          <div className="sidebar-brand__text">
            <span className="sidebar-brand__name">Takshashila University</span>
            <span className="sidebar-brand__sub">Grievance Portal</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-user-card">
          <div className="sidebar-user-card__avatar" aria-hidden="true">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="sidebar-user-card__meta">
            <div className="sidebar-user-card__name">{user?.name}</div>
            <div className="sidebar-user-card__role">{user?.role}</div>
            <div className="sidebar-user-card__id">{user?.userId}</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav__item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                {Icon && <Icon size={18} aria-hidden="true" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-logout-btn" onClick={logout}>
            <LogOut size={18} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main-wrap">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar__left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="dashboard-topbar__title">{title}</h1>
              {subtitle && <p className="dashboard-topbar__subtitle">{subtitle}</p>}
            </div>
          </div>

          <div className="dashboard-topbar__right">
            <div className="topbar-user-pill">
              <span className="topbar-user-pill__dept">{user?.department}</span>
              <span className="topbar-user-pill__role">{user?.role}</span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
