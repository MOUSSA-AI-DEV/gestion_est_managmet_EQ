import React, { useContext, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { 
  LayoutDashboard, 
  Wrench, 
  CalendarClock, 
  CheckSquare, 
  LogOut, 
  User,
  Users,
  Menu,
  X
} from 'lucide-react';

const Layout = () => {
  const { user, logout, hasRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="app-container">
      {/* Backdrop overlay for mobile sidebar */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`} 
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
            CMS Portal
          </h2>
          <button className="mobile-close-btn" onClick={() => setSidebarOpen(false)} aria-label="Fermer le menu">
            <X size={20} />
          </button>
        </div>
        
        <nav style={{ flex: 1, padding: '1rem 0' }}>
          {(hasRole('admin') || hasRole('planner')) && (
            <NavLink 
              to="/" 
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', padding: '0.75rem 1.5rem',
                color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                borderRight: isActive ? '3px solid var(--primary-color)' : '3px solid transparent',
              })}
            >
              <LayoutDashboard size={20} style={{ marginRight: '0.75rem' }} />
              Dashboard
            </NavLink>
          )}

          {(hasRole('admin') || hasRole('planner')) && (
            <NavLink 
              to="/equipments" 
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', padding: '0.75rem 1.5rem',
                color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                borderRight: isActive ? '3px solid var(--primary-color)' : '3px solid transparent',
              })}
            >
              <Wrench size={20} style={{ marginRight: '0.75rem' }} />
              Équipements
            </NavLink>
          )}

          {hasRole('admin') && (
            <NavLink 
              to="/users" 
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', padding: '0.75rem 1.5rem',
                color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                borderRight: isActive ? '3px solid var(--primary-color)' : '3px solid transparent',
              })}
            >
              <Users size={20} style={{ marginRight: '0.75rem' }} />
              Utilisateurs
            </NavLink>
          )}

          <NavLink 
            to="/control-plans" 
            onClick={() => setSidebarOpen(false)}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', padding: '0.75rem 1.5rem',
              color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
              backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
              borderRight: isActive ? '3px solid var(--primary-color)' : '3px solid transparent',
            })}
          >
            <CalendarClock size={20} style={{ marginRight: '0.75rem' }} />
            Plans de Contrôle
          </NavLink>

          <NavLink 
            to="/controls" 
            onClick={() => setSidebarOpen(false)}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', padding: '0.75rem 1.5rem',
              color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
              backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
              borderRight: isActive ? '3px solid var(--primary-color)' : '3px solid transparent',
            })}
          >
            <CheckSquare size={20} style={{ marginRight: '0.75rem' }} />
            Inspections
          </NavLink>
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              backgroundColor: 'var(--primary-color)', display: 'flex', 
              alignItems: 'center', justifyContent: 'center', marginRight: '0.75rem'
            }}>
              <User size={16} color="white" />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                {user.name}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {user.role?.name}
              </p>
            </div>
          </div>
          <button 
            className="btn" 
            onClick={handleLogout}
            style={{ width: '100%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)' }}
          >
            <LogOut size={16} style={{ marginRight: '0.5rem' }} />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="main-content">
        {/* Mobile Topbar */}
        <div className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button 
              className="mobile-menu-btn" 
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={24} />
            </button>
            <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
              CMS Portal
            </span>
          </div>
          <NotificationBell />
        </div>

        <header className="header" style={{ justifyContent: 'flex-end' }}>
          <NotificationBell />
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
