import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  CalendarDays,
  Layers,
  CheckSquare,
  FileSpreadsheet,
  Clock,
  FileText,
  Bell,
  ShieldAlert,
  Settings,
  Plus,
  Search,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Edit,
  UserX,
  ExternalLink,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Sidebar } from '../../components/common/Sidebar';
import { Navbar } from '../../components/common/Navbar';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { api } from '../../services/api';
import { Department, Subject, AcademicSession, Semester, ClassSection } from '../../types';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Management State
  const [students, setStudents] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [examinations, setExaminations] = useState<any[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');

  // Modals
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddFacultyModal, setShowAddFacultyModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAddNoticeModal, setShowAddNoticeModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Form states
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    email: '',
    studentId: '',
    rollNumber: '',
    departmentId: '',
    semesterId: '',
    classSectionId: '',
    academicSessionId: '',
    phone: '',
  });

  const [newFaculty, setNewFaculty] = useState({
    fullName: '',
    email: '',
    facultyId: '',
    departmentId: '',
    designation: 'Assistant Professor',
    phone: '',
  });

  const [newSubject, setNewSubject] = useState({
    code: '',
    name: '',
    departmentId: '',
    semesterId: '',
    credits: 4,
    type: 'THEORY',
  });

  const [newNotice, setNewNotice] = useState({
    title: '',
    category: 'ACADEMIC',
    priority: 'NORMAL',
    content: '',
  });

  const [assignData, setAssignData] = useState({
    facultyId: '',
    subjectId: '',
    classSectionId: '',
    academicSessionId: '',
    role: 'PRIMARY_INSTRUCTOR',
  });

  const fetchOverviewStats = async () => {
    setLoading(true);
    try {
      const res = await api.get<{
        success: boolean;
        stats: any;
        charts: any;
        recentActivities: any[];
      }>('/reports/admin/stats');
      if (res.success) {
        setStats(res.stats);
        setCharts(res.charts);
        setRecentActivities(res.recentActivities);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdownData = async () => {
    try {
      const [deptRes, subRes, sessRes, classRes, semRes] = await Promise.all([
        api.get<{ success: boolean; data: Department[] }>('/departments'),
        api.get<{ success: boolean; data: Subject[] }>('/subjects'),
        api.get<{ success: boolean; data: AcademicSession[] }>('/sessions'),
        api.get<{ success: boolean; data: ClassSection[] }>('/classes'),
        api.get<{ success: boolean; data: Semester[] }>('/classes/semesters'),
      ]);

      if (deptRes.success) setDepartments(deptRes.data);
      if (subRes.success) setSubjects(subRes.data);
      if (sessRes.success) setSessions(sessRes.data);
      if (classRes.success) setClasses(classRes.data);
      if (semRes.success) setSemesters(semRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTabRecords = async () => {
    try {
      if (activeTab === 'students') {
        const queryParams = new URLSearchParams();
        if (searchQuery) queryParams.append('search', searchQuery);
        if (deptFilter) queryParams.append('departmentId', deptFilter);
        if (semFilter) queryParams.append('semesterId', semFilter);

        const res = await api.get<{ success: boolean; data: any[] }>(
          `/students?${queryParams.toString()}`
        );
        if (res.success) setStudents(res.data);
      } else if (activeTab === 'faculty') {
        const res = await api.get<{ success: boolean; data: any[] }>('/faculty');
        if (res.success) setFaculty(res.data);
      } else if (activeTab === 'notices') {
        const res = await api.get<{ success: boolean; data: any[] }>('/notices?publishedOnly=false');
        if (res.success) setNotices(res.data);
      } else if (activeTab === 'examinations') {
        const res = await api.get<{ success: boolean; data: any[] }>('/examinations?publishedOnly=false');
        if (res.success) setExaminations(res.data);
      } else if (activeTab === 'audit_logs') {
        const res = await api.get<{ success: boolean; data: any[] }>('/audit');
        if (res.success) setAuditLogs(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOverviewStats();
    fetchDropdownData();
  }, []);

  useEffect(() => {
    fetchTabRecords();
  }, [activeTab, searchQuery, deptFilter, semFilter]);

  // Handle Add Student
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', newStudent);
      setShowAddStudentModal(false);
      fetchTabRecords();
      fetchOverviewStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Add Faculty
  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty', newFaculty);
      setShowAddFacultyModal(false);
      fetchTabRecords();
      fetchOverviewStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Add Subject
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/subjects', newSubject);
      setShowAddSubjectModal(false);
      fetchDropdownData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Add Notice
  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/notices', newNotice);
      setShowAddNoticeModal(false);
      fetchTabRecords();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Assign Faculty
  const handleAssignFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty/assign', assignData);
      setShowAssignModal(false);
      fetchTabRecords();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle CSV Download
  const downloadCsv = async (type: 'students' | 'attendance') => {
    try {
      const endpoint = type === 'students' ? '/students/export/csv' : '/reports/attendance/csv';
      const csvData = await api.get<string>(endpoint);
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bcet-${type}-report.csv`;
      a.click();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-bcet-bg flex">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen overflow-x-hidden">
        <Navbar currentTabName={activeTab} />

        <main className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8 flex-1">
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-150">
              {/* Institution Header Greeting */}
              <div className="bg-gradient-to-r from-bcet-navy via-slate-900 to-bcet-blue rounded-3xl p-7 text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-0 top-0 w-80 h-80 bg-bcet-cyan/15 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10 max-w-2xl">
                  <span className="text-xs font-bold uppercase tracking-wider text-bcet-cyan bg-bcet-cyan/20 px-3 py-1 rounded-full border border-bcet-cyan/30 inline-block mb-3">
                    Administrative Command Center
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Welcome to BCET Academic Control
                  </h2>
                  <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">
                    Automated academic operations, student attendance analytics, and session records for
                    Bengal College of Engineering and Technology, Durgapur.
                  </p>
                </div>
              </div>

              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <StatCard
                  title="Total Students"
                  value={stats?.totalStudents ?? '...'}
                  subtitle="Active Enrollments"
                  icon={<Users className="w-5 h-5" />}
                  color="blue"
                />
                <StatCard
                  title="Total Faculty"
                  value={stats?.totalFaculty ?? '...'}
                  subtitle="Teaching Staff"
                  icon={<GraduationCap className="w-5 h-5" />}
                  color="cyan"
                />
                <StatCard
                  title="Departments"
                  value={stats?.totalDepartments ?? '...'}
                  subtitle="Engineering & Tech"
                  icon={<Building2 className="w-5 h-5" />}
                  color="navy"
                />
                <StatCard
                  title="Active Subjects"
                  value={stats?.activeSubjects ?? '...'}
                  subtitle="Curriculum Courses"
                  icon={<BookOpen className="w-5 h-5" />}
                  color="amber"
                />
                <StatCard
                  title="Classes Today"
                  value={stats?.classesToday ?? '2'}
                  subtitle="Conducted Sessions"
                  icon={<Clock className="w-5 h-5" />}
                  color="green"
                />
                <StatCard
                  title="Avg Attendance"
                  value={`${stats?.averageAttendanceRate ?? 0}%`}
                  subtitle="College Aggregate"
                  icon={<CheckSquare className="w-5 h-5" />}
                  color="green"
                />
              </div>

              {/* Visual Charts Grid */}
              {charts && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Student Enrollment By Department */}
                  <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-bcet-text text-base">
                          Student Enrollment by Department
                        </h3>
                        <p className="text-xs text-bcet-muted">
                          Distribution across undergraduate engineering departments
                        </p>
                      </div>
                    </div>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={charts.enrollmentByDept} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #E2E8F0',
                              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            }}
                          />
                          <Bar dataKey="students" name="Students" fill="#2457A7" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Attendance Breakdown */}
                  <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-bcet-text text-base">Aggregate Attendance Ratio</h3>
                      <p className="text-xs text-bcet-muted mb-4">
                        Recorded student attendance across all class sessions
                      </p>
                    </div>
                    <div className="h-60 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={charts.attendanceBreakdown}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={85}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {charts.attendanceBreakdown.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
                      Standard threshold of 75% required for examination eligibility.
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Audit Activities Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-bcet-text text-base">Recent Institutional Activity</h3>
                    <p className="text-xs text-bcet-muted">
                      Audit trail of actions taken across the college platform
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('audit_logs')}
                    className="text-xs font-semibold text-bcet-blue hover:underline"
                  >
                    View Full Audit Log &rarr;
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 text-bcet-muted uppercase font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Action</th>
                        <th className="py-3.5 px-6">Entity</th>
                        <th className="py-3.5 px-6">Details</th>
                        <th className="py-3.5 px-6">Performed By</th>
                        <th className="py-3.5 px-6">Date & Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentActivities.map((act) => (
                        <tr key={act.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-6 font-semibold text-bcet-navy">
                            <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                              {act.action}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-slate-600">{act.entity}</td>
                          <td className="py-3.5 px-6 text-slate-700 max-w-xs truncate">{act.details}</td>
                          <td className="py-3.5 px-6">
                            <span className="font-medium text-bcet-text">{act.performedBy}</span>
                            <span className="text-[10px] text-slate-400 block">{act.role}</span>
                          </td>
                          <td className="py-3.5 px-6 text-slate-400">
                            {new Date(act.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STUDENT MANAGEMENT */}
          {activeTab === 'students' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Student Management Directory</h2>
                  <p className="text-xs text-bcet-muted">
                    Manage enrollments, section allotments, and institutional student profiles.
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => downloadCsv('students')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-bcet-navy hover:bg-slate-50 text-xs font-semibold shadow-sm transition-colors"
                  >
                    <Download className="w-4 h-4 text-slate-500" />
                    Export CSV
                  </button>
                  <button
                    onClick={() => setShowAddStudentModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Student
                  </button>
                </div>
              </div>

              {/* Filters Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, roll, or ID..."
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-bcet-blue"
                  />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-700"
                  >
                    <option value="">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code} - {d.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={semFilter}
                    onChange={(e) => setSemFilter(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-700"
                  >
                    <option value="">All Semesters</option>
                    {semesters.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Students Data Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 text-bcet-muted uppercase font-semibold">
                      <tr>
                        <th className="py-4 px-6">Roll No</th>
                        <th className="py-4 px-6">Student Name</th>
                        <th className="py-4 px-6">Student ID</th>
                        <th className="py-4 px-6">Department</th>
                        <th className="py-4 px-6">Semester</th>
                        <th className="py-4 px-6">Section</th>
                        <th className="py-4 px-6">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">
                            No student records found matching filter.
                          </td>
                        </tr>
                      ) : (
                        students.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-4 px-6 font-mono font-bold text-bcet-navy">{s.rollNumber}</td>
                            <td className="py-4 px-6">
                              <span className="font-bold text-bcet-text text-sm block">{s.fullName}</span>
                              <span className="text-[11px] text-slate-400">{s.user.email}</span>
                            </td>
                            <td className="py-4 px-6 font-mono text-slate-600">{s.studentId}</td>
                            <td className="py-4 px-6 font-semibold text-slate-700">{s.department.code}</td>
                            <td className="py-4 px-6 text-slate-600">{s.semester.name}</td>
                            <td className="py-4 px-6 font-medium text-bcet-blue">{s.classSection.name}</td>
                            <td className="py-4 px-6">
                              <Badge variant={s.accountStatus === 'ACTIVE' ? 'success' : 'danger'}>
                                {s.accountStatus}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FACULTY MANAGEMENT */}
          {activeTab === 'faculty' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Faculty & Instruction Directory</h2>
                  <p className="text-xs text-bcet-muted">
                    Manage professor profiles, designations, and class teaching allocations.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-bcet-navy hover:bg-slate-50 text-xs font-semibold shadow-sm transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-bcet-blue" />
                    Assign Subject
                  </button>
                  <button
                    onClick={() => setShowAddFacultyModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Faculty Member
                  </button>
                </div>
              </div>

              {/* Faculty Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {faculty.map((f) => (
                  <div
                    key={f.id}
                    className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-bcet-blue font-bold flex items-center justify-center text-base">
                          {f.fullName.charAt(0)}
                        </div>
                        <Badge variant="success">ACTIVE</Badge>
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-bcet-text">{f.fullName}</h4>
                        <p className="text-xs text-bcet-blue font-medium">{f.designation}</p>
                        <p className="text-xs text-slate-500 mt-1">{f.department.name}</p>
                      </div>
                      <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                        <div>Faculty ID: <span className="font-mono text-slate-800">{f.facultyId}</span></div>
                        <div>Email: <span className="text-slate-800">{f.user.email}</span></div>
                      </div>

                      {/* Assigned Subjects */}
                      {f.assignments && f.assignments.length > 0 && (
                        <div className="pt-3 border-t border-slate-100">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                            Assigned Courses:
                          </span>
                          <div className="space-y-1.5">
                            {f.assignments.map((a: any) => (
                              <div
                                key={a.id}
                                className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs flex items-center justify-between"
                              >
                                <div>
                                  <span className="font-bold text-bcet-navy">{a.subject.code}</span>
                                  <span className="text-[11px] text-slate-500 ml-1.5">{a.subject.name}</span>
                                </div>
                                <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200 font-semibold text-slate-700">
                                  {a.classSection.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DEPARTMENTS & SUBJECTS */}
          {(activeTab === 'departments' || activeTab === 'subjects') && (
            <div className="space-y-8 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Departments & Academic Curriculum</h2>
                  <p className="text-xs text-bcet-muted">
                    Configure institutional departments, subject credits, and course types.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddSubjectModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Course Subject
                </button>
              </div>

              {/* Department Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {departments.map((d) => (
                  <div key={d.id} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-sm font-extrabold text-bcet-blue bg-blue-50 px-3 py-1 rounded-xl">
                        {d.code}
                      </span>
                      <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-bcet-text">{d.name}</h3>
                    <p className="text-xs text-bcet-muted mt-1 leading-relaxed">{d.description}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-500 font-medium">
                      <span>{d._count?.students ?? 0} Students</span>
                      <span>{d._count?.faculty ?? 0} Faculty</span>
                      <span>{d._count?.subjects ?? 0} Subjects</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subjects Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h3 className="font-bold text-bcet-text text-sm">Approved Curriculum Subjects</h3>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-3.5 px-6">Code</th>
                      <th className="py-3.5 px-6">Subject Title</th>
                      <th className="py-3.5 px-6">Department</th>
                      <th className="py-3.5 px-6">Semester</th>
                      <th className="py-3.5 px-6">Credits</th>
                      <th className="py-3.5 px-6">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subjects.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-6 font-mono font-bold text-bcet-blue">{sub.code}</td>
                        <td className="py-3.5 px-6 font-medium text-bcet-text">{sub.name}</td>
                        <td className="py-3.5 px-6 font-semibold text-slate-600">{sub.department?.code}</td>
                        <td className="py-3.5 px-6 text-slate-600">{sub.semester?.name}</td>
                        <td className="py-3.5 px-6">{sub.credits} Credits</td>
                        <td className="py-3.5 px-6">
                          <Badge variant={sub.type === 'THEORY' ? 'primary' : 'neutral'}>
                            {sub.type}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: ATTENDANCE AUDIT & COMPLIANCE REPORTS */}
          {activeTab === 'attendance_reports' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Attendance Audit & Compliance Reports</h2>
                  <p className="text-xs text-bcet-muted">
                    Automated attendance verification records based on conducted sessions.
                  </p>
                </div>
                <button
                  onClick={() => downloadCsv('attendance')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Full Attendance Audit (CSV)
                </button>
              </div>

              {/* Policy Banner */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Official BCET Attendance Regulation:</span>
                  <p className="mt-0.5 leading-relaxed">
                    Attendance Percentage = (Classes Attended / Total Applicable Classes Conducted) × 100.
                    A minimum of 75.0% aggregate attendance is required to sit for University End-Semester
                    Examinations. Between 65.0% – 74.9% requires administrative medical condonation. Below 65.0%
                    is strictly debarred.
                  </p>
                </div>
              </div>

              {/* Sample Students Summary Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 font-bold text-sm text-bcet-text">
                  Semester 5 (CSE-A) Live Attendance Audit Preview
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-3.5 px-6">Roll</th>
                      <th className="py-3.5 px-6">Student</th>
                      <th className="py-3.5 px-6">Classes Conducted</th>
                      <th className="py-3.5 px-6">Attended</th>
                      <th className="py-3.5 px-6">Attendance %</th>
                      <th className="py-3.5 px-6">Eligibility Standing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-6 font-mono font-bold">10101</td>
                      <td className="py-3.5 px-6 font-semibold">Rahul Verma</td>
                      <td className="py-3.5 px-6 font-mono">28</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-emerald-600">25</td>
                      <td className="py-3.5 px-6 font-bold text-emerald-600">89.3%</td>
                      <td className="py-3.5 px-6">
                        <Badge variant="success">ELIGIBLE (Green)</Badge>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-6 font-mono font-bold">10102</td>
                      <td className="py-3.5 px-6 font-semibold">Priya Mukherjee</td>
                      <td className="py-3.5 px-6 font-mono">28</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-amber-600">20</td>
                      <td className="py-3.5 px-6 font-bold text-amber-600">71.4%</td>
                      <td className="py-3.5 px-6">
                        <Badge variant="warning">CONDONATION REQUIRED (Amber)</Badge>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-6 font-mono font-bold">10103</td>
                      <td className="py-3.5 px-6 font-semibold">Amit Das</td>
                      <td className="py-3.5 px-6 font-mono">28</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-rose-600">16</td>
                      <td className="py-3.5 px-6 font-bold text-rose-600">57.1%</td>
                      <td className="py-3.5 px-6">
                        <Badge variant="danger">DEBARRED (Red Alert)</Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: NOTICES */}
          {activeTab === 'notices' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Campus Notices & Circulars</h2>
                  <p className="text-xs text-bcet-muted">
                    Publish official notices across academic, examination, and administrative channels.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddNoticeModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Post Official Notice
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {notices.map((n) => (
                  <div key={n.id} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-bcet-blue uppercase">
                        {n.category}
                      </span>
                      <Badge variant={n.priority === 'HIGH' ? 'danger' : 'neutral'}>
                        {n.priority} PRIORITY
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-bcet-text leading-snug">{n.title}</h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">{n.content}</p>
                    <div className="pt-2 text-[11px] text-slate-400">
                      Published on {new Date(n.publishDate).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: AUDIT LOGS */}
          {activeTab === 'audit_logs' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">System Security & Audit Trail</h2>
                <p className="text-xs text-bcet-muted">
                  Immutable record of user logins, attendance markings, result publications, and profile updates.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-4 px-6">Timestamp</th>
                      <th className="py-4 px-6">Action</th>
                      <th className="py-4 px-6">Entity</th>
                      <th className="py-4 px-6">Details</th>
                      <th className="py-4 px-6">User Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60">
                        <td className="py-4 px-6 text-slate-400 font-mono text-[11px]">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-4 px-6 font-mono font-bold text-bcet-navy">{log.action}</td>
                        <td className="py-4 px-6 text-slate-600 font-medium">{log.entity}</td>
                        <td className="py-4 px-6 text-slate-700">{log.details}</td>
                        <td className="py-4 px-6 font-medium text-slate-800">
                          {log.user ? `${log.user.username} (${log.user.role})` : 'System'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 8: SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6 animate-in fade-in duration-150">
              <h2 className="text-lg font-bold text-bcet-navy">Institutional System Configuration</h2>
              <div className="space-y-4 text-xs text-slate-700">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-bcet-navy block text-sm">College Information</span>
                  <div>Name: Bengal College of Engineering and Technology</div>
                  <div>Address: Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, WB, India</div>
                  <div>Active Academic Session: 2026-2027</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-bcet-navy block text-sm">Attendance Policy Configuration</span>
                  <div>Mandatory Eligibility Threshold: <span className="font-bold text-emerald-600">75.0%</span></div>
                  <div>Condonation Range: <span className="font-bold text-amber-600">65.0% – 74.9%</span></div>
                  <div>Debarred Below: <span className="font-bold text-rose-600">65.0%</span></div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: ADD STUDENT */}
      <Modal
        isOpen={showAddStudentModal}
        onClose={() => setShowAddStudentModal(false)}
        title="Add New Student Record"
        maxWidth="lg"
      >
        <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Full Student Name</label>
            <input
              type="text"
              required
              value={newStudent.fullName}
              onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="e.g. Sourav Ganguly"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Institutional Email</label>
              <input
                type="email"
                required
                value={newStudent.email}
                onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                className="w-full p-2.5 border rounded-xl"
                placeholder="name@bcet.edu.in"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Student ID</label>
              <input
                type="text"
                required
                value={newStudent.studentId}
                onChange={(e) => setNewStudent({ ...newStudent, studentId: e.target.value })}
                className="w-full p-2.5 border rounded-xl"
                placeholder="BCET2026CS199"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Roll Number</label>
              <input
                type="text"
                required
                value={newStudent.rollNumber}
                onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                className="w-full p-2.5 border rounded-xl"
                placeholder="10199"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Department</label>
              <select
                required
                value={newStudent.departmentId}
                onChange={(e) => setNewStudent({ ...newStudent, departmentId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-semibold block mb-1">Semester</label>
              <select
                required
                value={newStudent.semesterId}
                onChange={(e) => setNewStudent({ ...newStudent, semesterId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">Class Section</label>
              <select
                required
                value={newStudent.classSectionId}
                onChange={(e) => setNewStudent({ ...newStudent, classSectionId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Section</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">Academic Session</label>
              <select
                required
                value={newStudent.academicSessionId}
                onChange={(e) => setNewStudent({ ...newStudent, academicSessionId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Session</option>
                {sessions.map((sess) => (
                  <option key={sess.id} value={sess.id}>
                    {sess.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddStudentModal(false)}
              className="px-4 py-2 border rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-bcet-navy text-white font-semibold rounded-xl hover:bg-bcet-hover"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD FACULTY */}
      <Modal
        isOpen={showAddFacultyModal}
        onClose={() => setShowAddFacultyModal(false)}
        title="Add Faculty Member"
        maxWidth="md"
      >
        <form onSubmit={handleAddFaculty} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Full Name & Title</label>
            <input
              type="text"
              required
              value={newFaculty.fullName}
              onChange={(e) => setNewFaculty({ ...newFaculty, fullName: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="e.g. Dr. Alok Kumar Roy"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Email</label>
              <input
                type="email"
                required
                value={newFaculty.email}
                onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })}
                className="w-full p-2.5 border rounded-xl"
                placeholder="alok.roy@bcet.edu.in"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Faculty ID</label>
              <input
                type="text"
                required
                value={newFaculty.facultyId}
                onChange={(e) => setNewFaculty({ ...newFaculty, facultyId: e.target.value })}
                className="w-full p-2.5 border rounded-xl"
                placeholder="BCET-FAC-CSE-09"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Department</label>
              <select
                required
                value={newFaculty.departmentId}
                onChange={(e) => setNewFaculty({ ...newFaculty, departmentId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Designation</label>
              <select
                value={newFaculty.designation}
                onChange={(e) => setNewFaculty({ ...newFaculty, designation: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Professor">Professor</option>
                <option value="HOD & Professor">HOD & Professor</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddFacultyModal(false)}
              className="px-4 py-2 border rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-bcet-navy text-white font-semibold rounded-xl hover:bg-bcet-hover"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ASSIGN SUBJECT */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Assign Course to Faculty"
        maxWidth="md"
      >
        <form onSubmit={handleAssignFaculty} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Select Faculty</label>
            <select
              required
              value={assignData.facultyId}
              onChange={(e) => setAssignData({ ...assignData, facultyId: e.target.value })}
              className="w-full p-2.5 border rounded-xl bg-white"
            >
              <option value="">Choose Instructor</option>
              {faculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.fullName} ({f.department?.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Select Subject</label>
            <select
              required
              value={assignData.subjectId}
              onChange={(e) => setAssignData({ ...assignData, subjectId: e.target.value })}
              className="w-full p-2.5 border rounded-xl bg-white"
            >
              <option value="">Choose Course</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} - {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Class Section</label>
              <select
                required
                value={assignData.classSectionId}
                onChange={(e) => setAssignData({ ...assignData, classSectionId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Choose Section</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Academic Session</label>
              <select
                required
                value={assignData.academicSessionId}
                onChange={(e) => setAssignData({ ...assignData, academicSessionId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Choose Session</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAssignModal(false)}
              className="px-4 py-2 border rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-bcet-navy text-white font-semibold rounded-xl hover:bg-bcet-hover"
            >
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: POST NOTICE */}
      <Modal
        isOpen={showAddNoticeModal}
        onClose={() => setShowAddNoticeModal(false)}
        title="Publish Official College Notice"
        maxWidth="md"
      >
        <form onSubmit={handleAddNotice} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Notice Title</label>
            <input
              type="text"
              required
              value={newNotice.title}
              onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="e.g. Autumn Semester Examination Routine"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Category</label>
              <select
                value={newNotice.category}
                onChange={(e) => setNewNotice({ ...newNotice, category: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="ACADEMIC">ACADEMIC</option>
                <option value="EXAM">EXAMINATION</option>
                <option value="EVENT">EVENT</option>
                <option value="GENERAL">GENERAL</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Priority</label>
              <select
                value={newNotice.priority}
                onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High (Immediate Alert)</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Notice Content</label>
            <textarea
              required
              rows={4}
              value={newNotice.content}
              onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="Provide complete notice details..."
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddNoticeModal(false)}
              className="px-4 py-2 border rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-bcet-navy text-white font-semibold rounded-xl hover:bg-bcet-hover"
            >
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
