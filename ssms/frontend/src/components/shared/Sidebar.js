// ============================================================
// SIDEBAR NAVIGATION
// Shows different menu items per role
// ============================================================
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
const MENUS = {
  admin: [
    { path: '/admin',              icon: '🏠', label: 'Dashboard'    },
    { path: '/admin/students',     icon: '👥', label: 'Students'     },
    { path: '/admin/attendance',   icon: '📊', label: 'Attendance'   },
    { path: '/admin/results',      icon: '📝', label: 'Results'      },
    { path: '/admin/timetable',    icon: '📅', label: 'Timetable'    },
    { path: '/admin/register',     icon: '➕', label: 'Add User'     },
  ],
  faculty: [
    { path: '/faculty',            icon: '🏠', label: 'Dashboard'    },
    { path: '/faculty/students',   icon: '👥', label: 'Students'     },
    { path: '/faculty/attendance', icon: '📊', label: 'Attendance'   },
    { path: '/faculty/results',    icon: '📝', label: 'Results'      },
    { path: '/faculty/timetable',  icon: '📅', label: 'Timetable'    },
  ],
  student: [
    { path: '/student',              icon: '🏠', label: 'My Dashboard' },
    { path: '/student/profile',      icon: '👤', label: 'My Profile'   },
    { path: '/student/attendance',   icon: '📊', label: 'Attendance'   },
    { path: '/student/results',      icon: '🎓', label: 'Results'      },
    { path: '/student/timetable',    icon: '📅', label: 'Timetable'    },
    { path: '/student/certificates', icon: '🏆', label: 'Certificates' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menu = MENUS[user?.role] || [];

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>Smart Student<br />Management</h2>
        <p>Academic Monitor · v1.0</p>
      </div>

      <nav className="sidebar-nav">
        {menu.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin' || item.path === '/faculty' || item.path === '/student'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar">{initials}</div>
          <div className="info">
            <div className="name">{user?.name}</div>
            <div className="role">{user?.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }}>
          Sign out →
        </button>
      </div>
    </div>
  );
}
