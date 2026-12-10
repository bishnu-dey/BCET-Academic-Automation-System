import React from 'react';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  CalendarDays,
  Layers,
  UserCheck,
  CheckSquare,
  FileSpreadsheet,
  Award,
  Clock,
  FileText,
  Bell,
  BarChart3,
  ShieldAlert,
  Settings,
  LogOut,
  FolderOpen,
  User,
  HelpCircle,
  ClipboardList,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed = false,
}) => {
  const { user, logout } = useAuth();

  const getAdminItems = () => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Student Management', icon: Users },
    { id: 'faculty', label: 'Faculty Management', icon: GraduationCap },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'subjects', label: 'Courses & Subjects', icon: BookOpen },
    { id: 'sessions', label: 'Academic Sessions', icon: CalendarDays },
    { id: 'classes', label: 'Classes & Sections', icon: Layers },
    { id: 'attendance_reports', label: 'Attendance Reports', icon: CheckSquare },
    { id: 'examinations', label: 'Examinations', icon: FileSpreadsheet },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'notices', label: 'Notices & Circulars', icon: Bell },
    { id: 'audit_logs', label: 'Audit Logs', icon: ShieldAlert },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  const getFacultyItems = () => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my_classes', label: 'My Classes & Sections', icon: Layers },
    { id: 'mark_attendance', label: 'Mark Attendance', icon: CheckSquare },
    { id: 'attendance_history', label: 'Attendance History', icon: ClipboardList },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'enter_marks', label: 'Enter Marks', icon: Award },
    { id: 'study_materials', label: 'Study Materials', icon: FolderOpen },
    { id: 'timetable', label: 'My Timetable', icon: Clock },
    { id: 'notices', label: 'Notices', icon: Bell },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const getStudentItems = () => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'My Attendance', icon: CheckSquare },
    { id: 'results', label: 'My Results', icon: Award },
    { id: 'assignments', label: 'My Assignments', icon: FileText },
    { id: 'materials', label: 'Study Materials', icon: FolderOpen },
    { id: 'timetable', label: 'Class Timetable', icon: Clock },
    { id: 'notices', label: 'Notices', icon: Bell },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'support', label: 'Help & Support', icon: HelpCircle },
  ];

  const items =
    user?.role === 'ADMIN'
      ? getAdminItems()
      : user?.role === 'FACULTY'
      ? getFacultyItems()
      : getStudentItems();

  return (
    <aside
      className={`bg-bcet-navy text-white flex flex-col h-screen fixed left-0 top-0 z-30 transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-5 border-b border-slate-700/60 flex-shrink-0">
        <Logo light showText={!collapsed} size="sm" />
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-bcet-cyan text-bcet-navy font-semibold shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-bcet-navy' : 'text-slate-400'}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* User profile & Logout */}
      <div className="p-4 border-t border-slate-700/60 flex-shrink-0 bg-slate-900/40">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-xs font-semibold text-white truncate">
                {user?.studentProfile?.fullName ||
                  user?.facultyProfile?.fullName ||
                  user?.username ||
                  'User'}
              </span>
              <span className="text-[10px] text-bcet-cyan uppercase font-bold tracking-wider">
                {user?.role}
              </span>
            </div>
          )}
          <button
            onClick={logout}
            title="Logout"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ml-auto"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
