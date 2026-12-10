import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Award,
  FileText,
  FolderOpen,
  Clock,
  Bell,
  User,
  Download,
  Printer,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Upload,
} from 'lucide-react';
import { Sidebar } from '../../components/common/Sidebar';
import { Navbar } from '../../components/common/Navbar';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  StudentAttendanceSummary,
  StudentResultsSummary,
  AssignmentItem,
  Notice,
} from '../../types';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Academic Data State
  const [attendanceData, setAttendanceData] = useState<StudentAttendanceSummary | null>(null);
  const [resultsData, setResultsData] = useState<StudentResultsSummary | null>(null);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  // Submit Assignment State
  const [selectedAssignmentForSubmit, setSelectedAssignmentForSubmit] = useState<AssignmentItem | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  // Fetch all student academic data from backend
  const fetchStudentData = async () => {
    setLoading(true);
    try {
      const [attRes, resRes, assignRes, matRes, ttRes, notRes] = await Promise.all([
        api.get<{ success: boolean; data: StudentAttendanceSummary }>('/attendance/student'),
        api.get<{ success: boolean; data: StudentResultsSummary }>('/examinations/results'),
        api.get<{ success: boolean; data: AssignmentItem[] }>('/assignments'),
        api.get<{ success: boolean; data: any[] }>('/materials'),
        api.get<{ success: boolean; data: any[] }>('/timetable'),
        api.get<{ success: boolean; data: Notice[] }>('/notices?publishedOnly=true'),
      ]);

      if (attRes.success) setAttendanceData(attRes.data);
      if (resRes.success) setResultsData(resRes.data);
      if (assignRes.success) setAssignments(assignRes.data);
      if (matRes.success) setMaterials(matRes.data);
      if (ttRes.success) setTimetable(ttRes.data);
      if (notRes.success) setNotices(notRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  // Handle assignment submission
  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignmentForSubmit) return;
    setSubmittingAssignment(true);

    try {
      await api.post(`/assignments/${selectedAssignmentForSubmit.id}/submit`, {
        submissionText,
      });
      alert('Assignment submitted successfully.');
      setSelectedAssignmentForSubmit(null);
      setSubmissionText('');
      // Refresh assignments
      api.get<{ success: boolean; data: AssignmentItem[] }>('/assignments').then((res) => {
        if (res.success) setAssignments(res.data);
      });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingAssignment(false);
    }
  };

  // Trigger browser print for Result Card
  const handlePrintResult = () => {
    window.print();
  };

  // Day highlight helper
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDayCode = dayNames[new Date().getDay()];

  const overallAtt = attendanceData?.summary?.overallPercentage ?? 100;
  const attStatus = attendanceData?.summary?.overallStatus ?? 'NORMAL';

  return (
    <div className="min-h-screen bg-bcet-bg flex">
      <div className="no-print">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      <div className="flex-1 ml-64 flex flex-col min-h-screen overflow-x-hidden">
        <div className="no-print">
          <Navbar currentTabName={activeTab} />
        </div>

        <main className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8 flex-1">
          {/* TAB 1: STUDENT OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-150">
              {/* Institutional Welcome Card */}
              <div className="bg-gradient-to-r from-bcet-navy via-slate-900 to-bcet-blue rounded-3xl p-7 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bcet-cyan/20 border border-bcet-cyan/30 text-xs font-bold text-bcet-cyan mb-3 uppercase tracking-wider">
                    Student Academic Portal
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Welcome back, {user?.studentProfile?.fullName || 'Student'}
                  </h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300 mt-2 font-medium">
                    <span>Roll No: <strong>{user?.studentProfile?.rollNumber}</strong></span>
                    <span>•</span>
                    <span>Student ID: <strong>{user?.studentProfile?.studentId}</strong></span>
                    <span>•</span>
                    <span>Dept: <strong>{user?.studentProfile?.department?.code}</strong></span>
                    <span>•</span>
                    <span>Class: <strong>{user?.studentProfile?.classSection?.name}</strong></span>
                  </div>
                </div>
              </div>

              {/* Attendance Alert Bar if below 75% */}
              {attStatus !== 'NORMAL' && (
                <div
                  className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                    attStatus === 'CRITICAL'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <span>
                      <strong>Attendance Advisory:</strong> Your current aggregate attendance is{' '}
                      <strong>{overallAtt}%</strong> (Threshold: 75%). Please ensure attendance in upcoming
                      sessions to maintain examination eligibility.
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveTab('attendance')}
                    className="font-bold underline text-xs flex-shrink-0"
                  >
                    View Details
                  </button>
                </div>
              )}

              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Overall Attendance"
                  value={`${overallAtt}%`}
                  subtitle={
                    attStatus === 'NORMAL'
                      ? 'Compliant (>=75%)'
                      : attStatus === 'WARNING'
                      ? 'Condonation Review'
                      : 'Debarred Danger'
                  }
                  icon={<CheckSquare className="w-5 h-5" />}
                  color={attStatus === 'NORMAL' ? 'green' : attStatus === 'WARNING' ? 'amber' : 'rose'}
                />

                <StatCard
                  title="Pending Assignments"
                  value={assignments.filter((a) => !a.submission).length}
                  subtitle="Course Tasks"
                  icon={<FileText className="w-5 h-5" />}
                  color="blue"
                />

                <StatCard
                  title="Published Results"
                  value={resultsData?.results?.length ?? 0}
                  subtitle="Grade Assessments"
                  icon={<Award className="w-5 h-5" />}
                  color="cyan"
                />

                <StatCard
                  title="Study Materials"
                  value={materials.length}
                  subtitle="Lecture Notes & PDFs"
                  icon={<FolderOpen className="w-5 h-5" />}
                  color="navy"
                />
              </div>

              {/* Upcoming Tasks & Latest Notices Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Upcoming Coursework */}
                <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-bcet-text text-base">Coursework & Deadlines</h3>
                    <button
                      onClick={() => setActiveTab('assignments')}
                      className="text-xs font-semibold text-bcet-blue hover:underline"
                    >
                      View All ({assignments.length}) &rarr;
                    </button>
                  </div>

                  <div className="space-y-3">
                    {assignments.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-bcet-blue">
                              {a.subjectCode}
                            </span>
                            <span className="text-xs font-bold text-bcet-text">{a.title}</span>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            Due on: {new Date(a.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        {a.submission ? (
                          <Badge variant="success">Submitted</Badge>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedAssignmentForSubmit(a);
                            }}
                            className="px-3 py-1.5 bg-bcet-navy text-white rounded-xl text-xs font-semibold hover:bg-bcet-hover"
                          >
                            Submit
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Notices */}
                <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-bcet-text text-base">Campus Notices</h3>
                    <button
                      onClick={() => setActiveTab('notices')}
                      className="text-xs font-semibold text-bcet-blue hover:underline"
                    >
                      Notice Board &rarr;
                    </button>
                  </div>

                  <div className="space-y-3">
                    {notices.slice(0, 3).map((n) => (
                      <div key={n.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-bcet-blue uppercase">{n.category}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(n.publishDate).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-bcet-text leading-snug line-clamp-1">{n.title}</h4>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Subject-wise Attendance Register</h2>
                  <p className="text-xs text-bcet-muted">
                    Official calculation formula: (Classes Attended / Classes Conducted) × 100.
                  </p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-xs font-semibold text-bcet-navy">
                  Aggregate: <span className="font-bold text-emerald-600">{overallAtt}%</span> (Threshold: 75.0%)
                </div>
              </div>

              {/* Subject Breakdown Cards with Visual Progress Bars */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {attendanceData?.subjects?.map((subj) => {
                  const pct = subj.percentage;
                  const isGreen = pct >= 75.0;
                  const isAmber = pct >= 65.0 && pct < 75.0;

                  return (
                    <div
                      key={subj.subjectId}
                      className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold bg-blue-50 text-bcet-blue px-2.5 py-1 rounded-lg">
                          {subj.subjectCode}
                        </span>
                        <Badge variant={isGreen ? 'success' : isAmber ? 'warning' : 'danger'}>
                          {subj.status}
                        </Badge>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-bcet-text">{subj.subjectName}</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">{subj.credits} Credits • {subj.type}</p>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>Attendance Rate</span>
                          <span
                            className={
                              isGreen ? 'text-emerald-600' : isAmber ? 'text-amber-600' : 'text-rose-600'
                            }
                          >
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-2.5 rounded-full transition-all ${
                              isGreen ? 'bg-emerald-600' : isAmber ? 'bg-amber-500' : 'bg-rose-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 grid grid-cols-3 text-center text-xs text-slate-500">
                        <div>
                          <span className="block text-slate-400 text-[10px]">Conducted</span>
                          <strong className="text-slate-800">{subj.classesConducted}</strong>
                        </div>
                        <div>
                          <span className="block text-slate-400 text-[10px]">Attended</span>
                          <strong className="text-emerald-700">{subj.classesAttended}</strong>
                        </div>
                        <div>
                          <span className="block text-slate-400 text-[10px]">Missed</span>
                          <strong className="text-rose-700">{subj.classesMissed}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Attendance Logs Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 font-bold text-sm text-bcet-text">
                  Recent Lecture Attendance Log
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-3.5 px-6">Date</th>
                      <th className="py-3.5 px-6">Course</th>
                      <th className="py-3.5 px-6">Instructor</th>
                      <th className="py-3.5 px-6">Lecture Topic</th>
                      <th className="py-3.5 px-6 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendanceData?.recentHistory?.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-6 font-mono text-slate-600">
                          {new Date(h.date).toLocaleDateString()} ({h.time})
                        </td>
                        <td className="py-3.5 px-6 font-bold text-bcet-navy">
                          {h.subjectCode} - {h.subject}
                        </td>
                        <td className="py-3.5 px-6 text-slate-600">{h.faculty}</td>
                        <td className="py-3.5 px-6 text-slate-500 max-w-xs truncate">{h.topic || 'Regular Lecture'}</td>
                        <td className="py-3.5 px-6 text-center">
                          <Badge variant={h.status === 'PRESENT' ? 'success' : 'danger'}>
                            {h.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: MY RESULTS (PRINTABLE SCORECARD) */}
          {activeTab === 'results' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between no-print">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Official Academic Scorecard</h2>
                  <p className="text-xs text-bcet-muted">
                    Published and verified semester examination results.
                  </p>
                </div>
                <button
                  onClick={handlePrintResult}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Print Scorecard
                </button>
              </div>

              {/* Printable Result Document Area */}
              <div id="printable-result" className="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
                {/* Official College Header for Print */}
                <div className="text-center pb-6 border-b-2 border-bcet-navy space-y-1">
                  <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    [DEMO DATA - SIMULATED FOR DEVELOPMENT TESTING]
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-bcet-navy uppercase tracking-wide">
                    BENGAL COLLEGE OF ENGINEERING AND TECHNOLOGY
                  </h2>
                  <p className="text-xs text-slate-500">
                    Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India
                  </p>
                  <h3 className="text-sm font-bold text-bcet-blue pt-2 uppercase tracking-wider">
                    Digital Statement of Examination Grades
                  </h3>
                </div>

                {/* Student Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 text-xs border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Name</span>
                    <strong className="text-bcet-text">{resultsData?.student?.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Roll Number</span>
                    <strong className="font-mono text-bcet-navy">{resultsData?.student?.rollNumber}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Student ID</span>
                    <strong className="font-mono text-bcet-navy">{resultsData?.student?.studentId}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Department</span>
                    <strong className="text-bcet-text">{resultsData?.student?.department}</strong>
                  </div>
                </div>

                {/* Results Table */}
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-100 text-bcet-navy uppercase font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Subject Code</th>
                      <th className="py-3 px-4">Subject Title</th>
                      <th className="py-3 px-4">Examination</th>
                      <th className="py-3 px-4 text-center">Marks Obtained</th>
                      <th className="py-3 px-4 text-center">Max Marks</th>
                      <th className="py-3 px-4 text-center">Percentage</th>
                      <th className="py-3 px-4 text-center">Grade</th>
                      <th className="py-3 px-4 text-center">Standing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {resultsData?.results?.map((res) => (
                      <tr key={res.id}>
                        <td className="py-3 px-4 font-mono font-bold text-bcet-blue">{res.subjectCode}</td>
                        <td className="py-3 px-4 font-medium text-slate-800">{res.subjectName}</td>
                        <td className="py-3 px-4 text-slate-500">{res.examinationName}</td>
                        <td className="py-3 px-4 text-center font-bold text-slate-800">{res.marksObtained}</td>
                        <td className="py-3 px-4 text-center text-slate-500">{res.maxMarks}</td>
                        <td className="py-3 px-4 text-center font-semibold">{res.percentage}%</td>
                        <td className="py-3 px-4 text-center font-extrabold text-bcet-navy">{res.grade}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {res.resultStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Scorecard Summary */}
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 text-xs">
                  <div className="text-slate-500">
                    Aggregate Percentage: <strong className="text-bcet-navy text-sm font-bold">{resultsData?.summary?.aggregatePercentage}%</strong>
                  </div>
                  <div className="text-slate-500">
                    Overall Academic Standing: <strong className="text-emerald-700 text-sm font-bold">PASS ({resultsData?.summary?.overallGrade})</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MY ASSIGNMENTS */}
          {activeTab === 'assignments' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">My Course Assignments</h2>
                <p className="text-xs text-bcet-muted">
                  Submit tasks, track instructor reviews, and verify awarded marks.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold bg-blue-50 text-bcet-blue px-2.5 py-1 rounded-lg">
                          {a.subjectCode}
                        </span>
                        {a.submission ? (
                          <Badge variant={a.submission.status === 'REVIEWED' ? 'success' : 'primary'}>
                            {a.submission.status}
                          </Badge>
                        ) : (
                          <Badge variant={a.urgency === 'OVERDUE' ? 'danger' : 'warning'}>
                            {a.urgency}
                          </Badge>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-bcet-text leading-snug">{a.title}</h3>
                      <p className="text-xs text-bcet-muted leading-relaxed line-clamp-3">{a.description}</p>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span>Max Marks: <strong>{a.maxMarks}</strong></span>
                        <span>Due: <strong>{new Date(a.dueDate).toLocaleDateString()}</strong></span>
                      </div>

                      {/* If evaluated, show feedback */}
                      {a.submission && a.submission.marksAwarded !== undefined && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900 space-y-1">
                          <div className="flex justify-between font-bold">
                            <span>Awarded Score:</span>
                            <span>{a.submission.marksAwarded} / {a.maxMarks}</span>
                          </div>
                          {a.submission.feedback && (
                            <p className="text-[11px] text-emerald-800 italic">
                              "{a.submission.feedback}"
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-2">
                      {a.submission ? (
                        <span className="block text-center py-2 text-xs font-semibold text-slate-500 bg-slate-50 rounded-xl">
                          Work Submitted on {new Date(a.submission.submittedAt).toLocaleDateString()}
                        </span>
                      ) : (
                        <button
                          onClick={() => setSelectedAssignmentForSubmit(a)}
                          className="w-full py-2.5 bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Upload className="w-3.5 h-3.5" /> Submit Assignment Solution
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: STUDY MATERIALS */}
          {activeTab === 'materials' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">Departmental Study Materials</h2>
                <p className="text-xs text-bcet-muted">
                  Download syllabus notes, PDF handouts, and lab references uploaded by professors.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {materials.map((m) => (
                  <div key={m.id} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-bcet-blue uppercase">
                          {m.fileType}
                        </span>
                        <span className="font-mono text-xs text-slate-400">{m.subject?.code}</span>
                      </div>
                      <h4 className="text-sm font-bold text-bcet-text">{m.title}</h4>
                      <p className="text-xs text-bcet-muted leading-relaxed line-clamp-2">{m.description}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        Prof. {m.faculty?.fullName}
                      </span>
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-bcet-blue hover:underline inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: CLASS TIMETABLE */}
          {activeTab === 'timetable' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">Class Weekly Routine</h2>
                <p className="text-xs text-bcet-muted">
                  Section timetable schedule with room allotments and lecture times.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-4 px-6">Day</th>
                      <th className="py-4 px-6">Time Slot</th>
                      <th className="py-4 px-6">Subject Code & Title</th>
                      <th className="py-4 px-6">Faculty Instructor</th>
                      <th className="py-4 px-6">Room / Lab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {timetable.map((t) => {
                      const isToday = t.dayOfWeek === currentDayCode;
                      return (
                        <tr key={t.id} className={isToday ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'}>
                          <td className="py-4 px-6 font-bold text-bcet-navy">
                            {t.dayOfWeek} {isToday && <span className="text-[10px] text-bcet-cyan ml-1 font-extrabold">(TODAY)</span>}
                          </td>
                          <td className="py-4 px-6 font-mono text-slate-600">{t.startTime} - {t.endTime}</td>
                          <td className="py-4 px-6 font-semibold text-bcet-blue">{t.subject.code}: {t.subject.name}</td>
                          <td className="py-4 px-6 text-slate-700">{t.faculty.fullName}</td>
                          <td className="py-4 px-6 font-medium text-slate-600">{t.classroom || 'Room 301'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 7: NOTICES */}
          {activeTab === 'notices' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">Institutional Notice Board</h2>
                <p className="text-xs text-bcet-muted">
                  Official circulars issued by Bengal College of Engineering and Technology.
                </p>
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
                      Posted on {new Date(n.publishDate).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: PROFILE */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6 animate-in fade-in duration-150">
              <h2 className="text-xl font-bold text-bcet-navy">Student Profile & Academic Record</h2>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Student Full Name:</span>
                  <span className="font-bold text-sm text-bcet-text">{user?.studentProfile?.fullName}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">University Roll Number:</span>
                  <span className="font-mono font-bold text-bcet-text">{user?.studentProfile?.rollNumber}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Institutional Student ID:</span>
                  <span className="font-mono font-bold text-bcet-text">{user?.studentProfile?.studentId}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Institutional Email:</span>
                  <span className="font-bold text-bcet-text">{user?.email}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Department:</span>
                  <span className="font-bold text-bcet-text">{user?.studentProfile?.department?.name}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Class Section:</span>
                  <span className="font-bold text-bcet-text">{user?.studentProfile?.classSection?.name}</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: SUBMIT ASSIGNMENT */}
      <Modal
        isOpen={!!selectedAssignmentForSubmit}
        onClose={() => setSelectedAssignmentForSubmit(null)}
        title={selectedAssignmentForSubmit ? `Submit: ${selectedAssignmentForSubmit.title}` : 'Submit Assignment'}
        maxWidth="md"
      >
        <form onSubmit={handleSubmitAssignment} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Assignment Question Summary</label>
            <p className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-200">
              {selectedAssignmentForSubmit?.description}
            </p>
          </div>

          <div>
            <label className="font-semibold block mb-1">
              Submission Text, GitHub Repository, or Solution Link
            </label>
            <textarea
              required
              rows={5}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Paste your solution explanation, code links, or answers here..."
              className="w-full p-2.5 border rounded-xl"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedAssignmentForSubmit(null)}
              className="px-4 py-2 border rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAssignment}
              className="px-5 py-2 bg-bcet-navy text-white font-bold rounded-xl disabled:opacity-50"
            >
              {submittingAssignment ? 'Submitting...' : 'Upload Submission'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
