import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  Mail,
  AlertTriangle,
  Award,
  Settings,
  ShieldAlert
} from 'lucide-react';

const Sidebar = () => {
  const storedUser = localStorage.getItem('cybershield_user');
  let user = null;
  if (storedUser) {
    try {
      user = JSON.parse(storedUser);
    } catch (e) {
      user = null;
    }
  }

  if (!user) return null;

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/courses', label: 'Courses & Lessons', icon: BookOpen },
    { to: '/chatbot', label: 'CyberGuard AI', icon: MessageSquare },
    { to: '/phishing-simulator', label: 'Phishing Simulator', icon: Mail },
    { to: '/reports', label: 'Report Threat', icon: AlertTriangle },
    { to: '/certificates', label: 'Certificates', icon: Award }
  ];

  // If Trainer or Admin, append admin panel link
  const isAdminOrTrainer = user.role === 'ADMIN' || user.role === 'TRAINER';

  return (
    <aside className="fixed bottom-0 left-0 z-40 hidden h-[calc(100vh-4rem)] w-64 border-r border-cyber-border bg-[#030712]/50 backdrop-blur-md md:block">
      <div className="flex h-full flex-col justify-between py-6 px-4">
        <div className="space-y-6">
          <p className="px-3 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
            Training Hub
          </p>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/20 shadow-[0_0_10px_rgba(0,242,254,0.1)]'
                        : 'text-slate-400 hover:bg-slate-900/50 hover:text-white border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {isAdminOrTrainer && (
          <div className="space-y-4 pt-4 border-t border-cyber-border/40">
            <p className="px-3 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              Management
            </p>
            <nav className="space-y-1">
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center space-x-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_10px_rgba(139,92,246,0.1)]'
                      : 'text-slate-400 hover:bg-slate-900/50 hover:text-white border border-transparent'
                  }`
                }
              >
                <ShieldAlert className="h-4 w-4" />
                <span>Admin Console</span>
              </NavLink>
            </nav>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
