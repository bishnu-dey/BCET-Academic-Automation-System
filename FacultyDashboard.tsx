import React, { useState, useEffect } from 'react';
import {
  Layers,
  CheckSquare,
  ClipboardList,
  FileText,
  Award,
  FolderOpen,
  Clock,
  Bell,
  User,
  Plus,
  Check,
  X,
  AlertCircle,
  CheckCircle2,
  Calendar,
  BookOpen,
  Download,
  Users,
} from 'lucide-react';
import { Sidebar } from '../../components/common/Sidebar';
import { Navbar } from '../../components/common/Navbar';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const FacultyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Mark Attendance State
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('10:30');
  const [topic, setTopic] = useState('');
  const [classStudents, setClassStudents] = useState<any[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'PRESENT' | 'ABSENT'>>({});
  const [submittingAttendance, setSubmittingAttendance] = useState(false);
  const [attendanceSuccessMsg, setAttendanceSuccessMsg] = useState<string | null>(null);
  const [attendanceErrorMsg, setAttendanceErrorMsg] = useState<string | null>(null);

  // Attendance History State
  const [attendanceSessions, setAttendanceSessions] = useState<any[]>([]);

  // Assignments State
  const [assignments, setAssignments] = useState<any[]>([]);
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    subjectId: '',
    classSectionId: '',
    maxMarks: 50,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });
  const [selectedAssignmentForReview, setSelectedAssignmentForReview] = useState<any | null>(null);
  const [gradingMarks, setGradingMarks] = useState<Record<string, number>>({});
  const [gradingFeedback, setGradingFeedback] = useState<Record<string, string>>({});

  // Enter Marks State
  const [examinations, setExaminations] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [examEligibleStudents, setExamEligibleStudents] = useState<any[]>([]);
  const [marksEntryMap, setMarksEntryMap] = useState<Record<string, number>>({});
  const [marksRemarksMap, setMarksRemarksMap] = useState<Record<string, string>>({});
  const [marksSuccessMsg, setMarksSuccessMsg] = useState<string | null>(null);

  // Study Materials State
  const [materials, setMaterials] = useState<any[]>([]);
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    description: '',
    subjectId: '',
    fileUrl: '',
    fileType: 'PDF',
  });

  // Timetable State
  const [timetable, setTimetable] = useState<any[]>([]);

  // Fetch Dashboard Stats & Assigned Classes
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; stats: any; classes: any[] }>(
        '/reports/faculty/stats'
      );
      if (res.success) {
        setStats(res.stats);
        setAssignedClasses(res.classes);
        if (res.classes.length > 0) {
          setSelectedClassId(res.classes[0].classSectionId);
          setSelectedSubjectId(res.classes[0].subjectId);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // When class is selected for attendance, load its students
  useEffect(() => {
    if (selectedClassId) {
      api
        .get<{ success: boolean; data: any }>(`/classes/${selectedClassId}`)
        .then((res) => {
          if (res.success && res.data?.students) {
            setClassStudents(res.data.students);
            // Default all students to PRESENT
            const initialMap: Record<string, 'PRESENT' | 'ABSENT'> = {};
            res.data.students.forEach((s: any) => {
              initialMap[s.id] = 'PRESENT';
            });
            setAttendanceMap(initialMap);
          }
        })
        .catch(() => {});
    }
  }, [selectedClassId]);

  // Tab specific fetches
  useEffect(() => {
    if (activeTab === 'attendance_history') {
      api.get<{ success: boolean; data: any[] }>('/attendance/sessions').then((res) => {
        if (res.success) setAttendanceSessions(res.data);
      });
    } else if (activeTab === 'assignments') {
      api.get<{ success: boolean; data: any[] }>('/assignments').then((res) => {
        if (res.success) setAssignments(res.data);
      });
    } else if (activeTab === 'enter_marks') {
      api.get<{ success: boolean; data: any[] }>('/examinations?publishedOnly=false').then((res) => {
        if (res.success) setExaminations(res.data);
      });
    } else if (activeTab === 'study_materials') {
      api.get<{ success: boolean; data: any[] }>('/materials').then((res) => {
        if (res.success) setMaterials(res.data);
      });
    } else if (activeTab === 'timetable') {
      api.get<{ success: boolean; data: any[] }>('/timetable').then((res) => {
        if (res.success) setTimetable(res.data);
      });
    }
  }, [activeTab]);

  // Submit Attendance Handler
  const handleAttendanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttendanceSuccessMsg(null);
    setAttendanceErrorMsg(null);
    setSubmittingAttendance(true);

    try {
      const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
        studentId,
        status,
      }));

      const res = await api.post<{
        success: boolean;
        message: string;
        presentCount: number;
        absentCount: number;
      }>('/attendance/sessions', {
        classSectionId: selectedClassId,
        subjectId: selectedSubjectId,
        sessionDate,
        startTime,
        endTime,
        topic: topic || 'Regular Class Session Lecture',
        records,
      });

      if (res.success) {
        setAttendanceSuccessMsg(
          `Success! Recorded session for ${records.length} students (${res.presentCount} Present, ${res.absentCount} Absent).`
        );
        fetchDashboardData();
      }
    } catch (err: any) {
      setAttendanceErrorMsg(err.message || 'Failed to submit attendance.');
    } finally {
      setSubmittingAttendance(false);
    }
  };

  // Helper: Toggle all to PRESENT or ABSENT
  const setAllAttendance = (status: 'PRESENT' | 'ABSENT') => {
    const updated: Record<string, 'PRESENT' | 'ABSENT'> = {};
    classStudents.forEach((s) => {
      updated[s.id] = status;
    });
    setAttendanceMap(updated);
  };

  // Create Assignment Handler
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/assignments', newAssignment);
      setShowAddAssignmentModal(false);
      api.get<{ success: boolean; data: any[] }>('/assignments').then((res) => {
        if (res.success) setAssignments(res.data);
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Load Submissions for an Assignment
  const handleViewSubmissions = async (assignmentId: string) => {
    try {
      const res = await api.get<{ success: boolean; data: any }>(
        `/assignments/${assignmentId}/submissions`
      );
      if (res.success) {
        setSelectedAssignmentForReview(res.data);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Grade a submission
  const handleSaveGrade = async (submissionId: string) => {
    try {
      const marks = gradingMarks[submissionId];
      const feedback = gradingFeedback[submissionId] || '';

      await api.post(`/assignments/submissions/${submissionId}/grade`, {
        marksAwarded: marks,
        feedback,
      });

      alert('Grade saved and student notified successfully.');
      if (selectedAssignmentForReview) {
        handleViewSubmissions(selectedAssignmentForReview.id);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Submit Marks
  const handleSubmitMarks = async () => {
    setMarksSuccessMsg(null);
    try {
      const marksList = Object.entries(marksEntryMap).map(([studentId, marksObtained]) => ({
        studentId,
        marksObtained,
        remarks: marksRemarksMap[studentId] || '',
      }));

      await api.post('/examinations/marks', {
        assessmentId: selectedAssessmentId,
        marks: marksList,
        status: 'SUBMITTED',
      });

      setMarksSuccessMsg('Marks recorded and submitted for publication review.');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Upload Study Material
  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/materials', newMaterial);
      setShowAddMaterialModal(false);
      api.get<{ success: boolean; data: any[] }>('/materials').then((res) => {
        if (res.success) setMaterials(res.data);
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Counts for attendance
  const presentCount = Object.values(attendanceMap).filter((s) => s === 'PRESENT').length;
  const absentCount = classStudents.length - presentCount;

  return (
    <div className="min-h-screen bg-bcet-bg flex">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 ml-64 flex flex-col min-h-screen overflow-x-hidden">
        <Navbar currentTabName={activeTab} />

        <main className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8 flex-1">
          {/* TAB 1: FACULTY OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-150">
              {/* Faculty Greeting Banner */}
              <div className="bg-gradient-to-r from-bcet-navy via-slate-900 to-bcet-blue rounded-3xl p-7 text-white shadow-xl relative overflow-hidden">
                <div className="max-w-2xl relative z-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-bcet-cyan bg-bcet-cyan/20 px-3 py-1 rounded-full border border-bcet-cyan/30 inline-block mb-3">
                    Faculty Instructional Portal
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {user?.facultyProfile?.fullName || 'Faculty Member'}
                  </h2>
                  <p className="text-slate-300 text-xs sm:text-sm mt-1">
                    {user?.facultyProfile?.designation} • Department of {user?.facultyProfile?.department?.name || 'Computer Science & Engineering'}
                  </p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <StatCard
                  title="Assigned Courses"
                  value={stats?.assignedSubjects ?? '...'}
                  subtitle="Active Subjects"
                  icon={<BookOpen className="w-5 h-5" />}
                  color="blue"
                />
                <StatCard
                  title="Assigned Classes"
                  value={stats?.assignedClasses ?? '...'}
                  subtitle="Sections Allotted"
                  icon={<Layers className="w-5 h-5" />}
                  color="cyan"
                />
                <StatCard
                  title="Students"
                  value={stats?.totalStudents ?? '...'}
                  subtitle="In Assigned Classes"
                  icon={<Users className="w-5 h-5" />}
                  color="green"
                />
                <StatCard
                  title="Classes Today"
                  value={stats?.classesToday ?? '2'}
                  subtitle="Lectures on Routine"
                  icon={<Clock className="w-5 h-5" />}
                  color="navy"
                />
                <StatCard
                  title="Pending Reviews"
                  value={stats?.pendingReviews ?? '0'}
                  subtitle="Assignments to Grade"
                  icon={<FileText className="w-5 h-5" />}
                  color="amber"
                />
                <StatCard
                  title="Examinations"
                  value={stats?.upcomingExams ?? '1'}
                  subtitle="Assessment Rounds"
                  icon={<Award className="w-5 h-5" />}
                  color="rose"
                />
              </div>

              {/* Quick Actions Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-bcet-blue flex items-center justify-center">
                      <CheckSquare className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-bcet-text">Take Daily Attendance</h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Select your assigned class and subject to record present and absent students in real-time.
                    </p>
                  </div>
                  <div className="pt-5">
                    <button
                      onClick={() => setActiveTab('mark_attendance')}
                      className="w-full py-2.5 bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold rounded-xl transition-colors"
                    >
                      Open Attendance Register &rarr;
                    </button>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-50 text-bcet-cyan flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-bcet-text">Enter Assessment Marks</h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Enter and submit scores for mid-term tests and lab practical assessments with score validation.
                    </p>
                  </div>
                  <div className="pt-5">
                    <button
                      onClick={() => setActiveTab('enter_marks')}
                      className="w-full py-2.5 bg-bcet-blue hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors"
                    >
                      Enter Assessment Marks &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY CLASSES */}
          {activeTab === 'my_classes' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">My Assigned Classes & Sections</h2>
                <p className="text-xs text-bcet-muted">
                  Official instructional sections assigned by Department Administration.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assignedClasses.map((c) => (
                  <div key={c.assignmentId} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm bg-blue-50 text-bcet-blue px-3 py-1 rounded-xl">
                        {c.className}
                      </span>
                      <Badge variant="primary">{c.role}</Badge>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-bcet-text">{c.subjectName}</h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">{c.subjectCode}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span>Total Students: <strong className="text-bcet-navy">{c.studentCount}</strong></span>
                      <button
                        onClick={() => {
                          setSelectedClassId(c.classSectionId);
                          setSelectedSubjectId(c.subjectId);
                          setActiveTab('mark_attendance');
                        }}
                        className="text-xs font-semibold text-bcet-blue hover:underline"
                      >
                        Mark Attendance &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: MARK ATTENDANCE (FULL 8-STEP WORKFLOW) */}
          {activeTab === 'mark_attendance' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">Mark Class Attendance</h2>
                <p className="text-xs text-bcet-muted">
                  Record daily lecture attendance. Real-time percentages will update across all student portals.
                </p>
              </div>

              {/* Status messages */}
              {attendanceSuccessMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>{attendanceSuccessMsg}</span>
                </div>
              )}

              {attendanceErrorMsg && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-800">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  <span>{attendanceErrorMsg}</span>
                </div>
              )}

              {/* Session Selector Form */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="font-semibold block mb-1.5 text-slate-700">1. Select Assigned Class</label>
                    <select
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                    >
                      {assignedClasses.map((c) => (
                        <option key={c.assignmentId} value={c.classSectionId}>
                          {c.className} ({c.subjectCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1.5 text-slate-700">2. Select Subject</label>
                    <select
                      value={selectedSubjectId}
                      onChange={(e) => setSelectedSubjectId(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                    >
                      {assignedClasses.map((c) => (
                        <option key={c.assignmentId} value={c.subjectId}>
                          {c.subjectCode} - {c.subjectName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1.5 text-slate-700">3. Session Date</label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1.5 text-slate-700">4. Time Slot</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-1/2 p-2.5 border border-slate-200 rounded-xl text-center"
                        placeholder="09:30"
                      />
                      <input
                        type="text"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-1/2 p-2.5 border border-slate-200 rounded-xl text-center"
                        placeholder="10:30"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1.5 text-xs text-slate-700">Lecture Topic (Optional)</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Unit 3: Normal Forms and Multi-valued Dependencies"
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Student Attendance Register Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/60">
                  <div>
                    <h3 className="font-bold text-bcet-text text-sm">Authorized Student Roll Register</h3>
                    <p className="text-xs text-bcet-muted">
                      Total Eligible: {classStudents.length} Students
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Live Present / Absent counters */}
                    <div className="flex items-center gap-2 text-xs font-semibold mr-2">
                      <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-xl border border-emerald-200">
                        {presentCount} Present
                      </span>
                      <span className="bg-rose-50 text-rose-700 px-3 py-1 rounded-xl border border-rose-200">
                        {absentCount} Absent
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAllAttendance('PRESENT')}
                      className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-lg text-xs font-semibold"
                    >
                      Mark All Present
                    </button>
                    <button
                      type="button"
                      onClick={() => setAllAttendance('ABSENT')}
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Roll No</th>
                        <th className="py-3.5 px-6">Student ID</th>
                        <th className="py-3.5 px-6">Full Name</th>
                        <th className="py-3.5 px-6 text-center">Status</th>
                        <th className="py-3.5 px-6 text-right">Quick Toggle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {classStudents.map((st) => {
                        const status = attendanceMap[st.id] || 'PRESENT';
                        const isPresent = status === 'PRESENT';
                        return (
                          <tr key={st.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3.5 px-6 font-mono font-bold text-bcet-navy">
                              {st.rollNumber}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-slate-500">{st.studentId}</td>
                            <td className="py-3.5 px-6 font-semibold text-bcet-text">{st.fullName}</td>
                            <td className="py-3.5 px-6 text-center">
                              <Badge variant={isPresent ? 'success' : 'danger'}>
                                {status}
                              </Badge>
                            </td>
                            <td className="py-3.5 px-6 text-right">
                              <div className="inline-flex rounded-xl shadow-sm border border-slate-200 p-0.5 bg-slate-100">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAttendanceMap({ ...attendanceMap, [st.id]: 'PRESENT' })
                                  }
                                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                                    isPresent
                                      ? 'bg-emerald-600 text-white shadow-sm'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAttendanceMap({ ...attendanceMap, [st.id]: 'ABSENT' })
                                  }
                                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                                    !isPresent
                                      ? 'bg-rose-600 text-white shadow-sm'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-bcet-muted">
                    Attendance summary: <strong className="text-emerald-700">{presentCount} Present</strong>,{' '}
                    <strong className="text-rose-700">{absentCount} Absent</strong>.
                  </div>
                  <button
                    onClick={handleAttendanceSubmit}
                    disabled={submittingAttendance || classStudents.length === 0}
                    className="px-6 py-3 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {submittingAttendance ? 'Saving Attendance...' : 'Confirm & Submit Attendance'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ATTENDANCE HISTORY */}
          {activeTab === 'attendance_history' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">Conducted Sessions & Attendance History</h2>
                <p className="text-xs text-bcet-muted">
                  Log of past lecture sessions conducted with authorized correction support.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-4 px-6">Date</th>
                      <th className="py-4 px-6">Time Slot</th>
                      <th className="py-4 px-6">Class Section</th>
                      <th className="py-4 px-6">Subject</th>
                      <th className="py-4 px-6">Topic</th>
                      <th className="py-4 px-6 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendanceSessions.map((sess) => (
                      <tr key={sess.id} className="hover:bg-slate-50/60">
                        <td className="py-4 px-6 font-semibold text-bcet-navy">
                          {new Date(sess.sessionDate).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 font-mono text-slate-500">
                          {sess.startTime} - {sess.endTime}
                        </td>
                        <td className="py-4 px-6 font-bold text-slate-700">{sess.classSection.name}</td>
                        <td className="py-4 px-6 font-medium text-bcet-blue">
                          {sess.subject.code}: {sess.subject.name}
                        </td>
                        <td className="py-4 px-6 text-slate-600 max-w-xs truncate">{sess.topic}</td>
                        <td className="py-4 px-6 text-center">
                          <Badge variant="success">CONDUCTED</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: ASSIGNMENT MANAGEMENT */}
          {activeTab === 'assignments' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Coursework & Assignments</h2>
                  <p className="text-xs text-bcet-muted">
                    Publish assignment questions, track student submission deadlines, and evaluate solutions.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddAssignmentModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Create Assignment
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assignments.map((a) => (
                  <div key={a.id} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold bg-blue-50 text-bcet-blue px-2.5 py-1 rounded-lg">
                          {a.subject.code} • {a.classSection.name}
                        </span>
                        <Badge variant={a.status === 'PUBLISHED' ? 'success' : 'neutral'}>
                          {a.status}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-bcet-text leading-snug">{a.title}</h3>
                      <p className="text-xs text-bcet-muted line-clamp-3 leading-relaxed">{a.description}</p>
                      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                        <span>Max Marks: <strong>{a.maxMarks}</strong></span>
                        <span>Due: <strong>{new Date(a.dueDate).toLocaleDateString()}</strong></span>
                      </div>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => handleViewSubmissions(a.id)}
                        className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-bcet-navy text-xs font-semibold rounded-xl transition-colors"
                      >
                        Review Student Submissions ({a._count?.submissions ?? 0}) &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: ENTER MARKS */}
          {activeTab === 'enter_marks' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">Examination Marks Entry</h2>
                <p className="text-xs text-bcet-muted">
                  Record internal marks and exam scores. System validates maximum permitted thresholds.
                </p>
              </div>

              {marksSuccessMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>{marksSuccessMsg}</span>
                </div>
              )}

              {/* Assessment Selector */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold block mb-1.5 text-slate-700">Select Examination</label>
                    <select
                      value={selectedExamId}
                      onChange={(e) => {
                        setSelectedExamId(e.target.value);
                        const exam = examinations.find((x) => x.id === e.target.value);
                        if (exam?.assessments?.[0]) {
                          setSelectedAssessmentId(exam.assessments[0].id);
                        }
                      }}
                      className="w-full p-2.5 border rounded-xl bg-white"
                    >
                      <option value="">Choose Examination</option>
                      {examinations.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.name} ({ex.examType})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1.5 text-slate-700">Select Subject Assessment</label>
                    <select
                      value={selectedAssessmentId}
                      onChange={(e) => setSelectedAssessmentId(e.target.value)}
                      className="w-full p-2.5 border rounded-xl bg-white"
                    >
                      <option value="">Choose Assessment</option>
                      {examinations
                        .find((x) => x.id === selectedExamId)
                        ?.assessments?.map((ass: any) => (
                          <option key={ass.id} value={ass.id}>
                            {ass.subject.code} - {ass.subject.name} (Max: {ass.maxMarks} marks)
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Marks Input Register */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 font-bold text-sm text-bcet-text">
                  Student Marks Entry Sheet
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-3.5 px-6">Roll</th>
                      <th className="py-3.5 px-6">Student Name</th>
                      <th className="py-3.5 px-6">Marks Obtained (Max 30)</th>
                      <th className="py-3.5 px-6">Feedback / Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classStudents.map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-6 font-mono font-bold">{st.rollNumber}</td>
                        <td className="py-3.5 px-6 font-semibold">{st.fullName}</td>
                        <td className="py-3.5 px-6">
                          <input
                            type="number"
                            min="0"
                            max="30"
                            step="0.5"
                            placeholder="Score (0-30)"
                            value={marksEntryMap[st.id] ?? ''}
                            onChange={(e) =>
                              setMarksEntryMap({
                                ...marksEntryMap,
                                [st.id]: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="w-28 p-2 border border-slate-200 rounded-lg font-mono font-bold"
                          />
                        </td>
                        <td className="py-3.5 px-6">
                          <input
                            type="text"
                            placeholder="Optional evaluation comment"
                            value={marksRemarksMap[st.id] ?? ''}
                            onChange={(e) =>
                              setMarksRemarksMap({
                                ...marksRemarksMap,
                                [st.id]: e.target.value,
                              })
                            }
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-5 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={handleSubmitMarks}
                    className="px-6 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-bold transition-colors"
                  >
                    Submit Assessment Marks
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: STUDY MATERIALS */}
          {activeTab === 'study_materials' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-bcet-navy">Course Study Materials & Handouts</h2>
                  <p className="text-xs text-bcet-muted">
                    Distribute syllabus lecture notes, presentations, and technical documentation.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddMaterialModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bcet-navy hover:bg-bcet-hover text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Upload Material
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {materials.map((m) => (
                  <div key={m.id} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-bcet-blue uppercase">
                          {m.fileType}
                        </span>
                        <span className="font-mono text-xs text-slate-400">{m.subject.code}</span>
                      </div>
                      <h4 className="text-sm font-bold text-bcet-text">{m.title}</h4>
                      <p className="text-xs text-bcet-muted leading-relaxed line-clamp-2">{m.description}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        {new Date(m.uploadDate).toLocaleDateString()}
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

          {/* TAB 8: TIMETABLE */}
          {activeTab === 'timetable' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h2 className="text-xl font-bold text-bcet-navy">My Weekly Teaching Routine</h2>
                <p className="text-xs text-bcet-muted">
                  Official class allocations scheduled across the institutional week.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-bcet-muted uppercase font-semibold">
                    <tr>
                      <th className="py-4 px-6">Day</th>
                      <th className="py-4 px-6">Time</th>
                      <th className="py-4 px-6">Class Section</th>
                      <th className="py-4 px-6">Subject Code & Name</th>
                      <th className="py-4 px-6">Classroom / Lab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {timetable.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/60">
                        <td className="py-4 px-6 font-bold text-bcet-navy">{t.dayOfWeek}</td>
                        <td className="py-4 px-6 font-mono text-slate-500">{t.startTime} - {t.endTime}</td>
                        <td className="py-4 px-6 font-semibold">{t.classSection.name}</td>
                        <td className="py-4 px-6 font-medium text-bcet-blue">{t.subject.code}: {t.subject.name}</td>
                        <td className="py-4 px-6 text-slate-700">{t.classroom || 'Academic Block'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 9: FACULTY PROFILE */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6 animate-in fade-in duration-150">
              <h2 className="text-xl font-bold text-bcet-navy">Instructor Profile Details</h2>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Full Name:</span>
                  <span className="font-bold text-sm text-bcet-text">{user?.facultyProfile?.fullName}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Faculty Identification:</span>
                  <span className="font-mono font-bold text-bcet-text">{user?.facultyProfile?.facultyId}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Institutional Email:</span>
                  <span className="font-bold text-bcet-text">{user?.email}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Department:</span>
                  <span className="font-bold text-bcet-text">{user?.facultyProfile?.department?.name}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block">Designation:</span>
                  <span className="font-bold text-bcet-text">{user?.facultyProfile?.designation}</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: CREATE ASSIGNMENT */}
      <Modal
        isOpen={showAddAssignmentModal}
        onClose={() => setShowAddAssignmentModal(false)}
        title="Post New Assignment"
        maxWidth="md"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Assignment Title</label>
            <input
              type="text"
              required
              value={newAssignment.title}
              onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="e.g. B-Tree & Hash Index Benchmarking"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Description & Requirements</label>
            <textarea
              required
              rows={4}
              value={newAssignment.description}
              onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="Provide exact task requirements..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Class Section</label>
              <select
                required
                value={newAssignment.classSectionId}
                onChange={(e) => setNewAssignment({ ...newAssignment, classSectionId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Section</option>
                {assignedClasses.map((c) => (
                  <option key={c.assignmentId} value={c.classSectionId}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">Subject</label>
              <select
                required
                value={newAssignment.subjectId}
                onChange={(e) => setNewAssignment({ ...newAssignment, subjectId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Subject</option>
                {assignedClasses.map((c) => (
                  <option key={c.assignmentId} value={c.subjectId}>
                    {c.subjectCode} - {c.subjectName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Maximum Marks</label>
              <input
                type="number"
                required
                value={newAssignment.maxMarks}
                onChange={(e) => setNewAssignment({ ...newAssignment, maxMarks: parseInt(e.target.value, 10) || 50 })}
                className="w-full p-2.5 border rounded-xl"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Submission Deadline</label>
              <input
                type="date"
                required
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                className="w-full p-2.5 border rounded-xl"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddAssignmentModal(false)}
              className="px-4 py-2 border rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-bcet-navy text-white font-bold rounded-xl"
            >
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: REVIEW SUBMISSIONS */}
      <Modal
        isOpen={!!selectedAssignmentForReview}
        onClose={() => setSelectedAssignmentForReview(null)}
        title={selectedAssignmentForReview ? `Submissions: ${selectedAssignmentForReview.title}` : 'Submissions'}
        maxWidth="xl"
      >
        <div className="space-y-4 text-xs">
          {selectedAssignmentForReview?.submissions?.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No submissions uploaded by students yet.</div>
          ) : (
            selectedAssignmentForReview?.submissions?.map((sub: any) => (
              <div key={sub.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-bcet-navy">{sub.student.fullName}</span>
                    <span className="text-[11px] text-slate-400 ml-2">Roll: {sub.student.rollNumber}</span>
                  </div>
                  <Badge variant={sub.status === 'REVIEWED' ? 'success' : 'warning'}>
                    {sub.status}
                  </Badge>
                </div>

                {sub.submissionText && (
                  <p className="p-3 bg-white rounded-xl border border-slate-200 text-slate-700 whitespace-pre-wrap font-mono text-[11px]">
                    {sub.submissionText}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="number"
                    placeholder="Marks"
                    max={selectedAssignmentForReview.maxMarks}
                    defaultValue={sub.marksAwarded ?? ''}
                    onChange={(e) =>
                      setGradingMarks({ ...gradingMarks, [sub.id]: parseFloat(e.target.value) || 0 })
                    }
                    className="w-24 p-2 border rounded-xl font-bold font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Instructor feedback..."
                    defaultValue={sub.feedback ?? ''}
                    onChange={(e) =>
                      setGradingFeedback({ ...gradingFeedback, [sub.id]: e.target.value })
                    }
                    className="flex-1 p-2 border rounded-xl"
                  />
                  <button
                    onClick={() => handleSaveGrade(sub.id)}
                    className="px-4 py-2 bg-bcet-blue text-white rounded-xl font-bold"
                  >
                    Save Grade
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* MODAL: UPLOAD STUDY MATERIAL */}
      <Modal
        isOpen={showAddMaterialModal}
        onClose={() => setShowAddMaterialModal(false)}
        title="Upload Course Study Material"
        maxWidth="md"
      >
        <form onSubmit={handleCreateMaterial} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">Title</label>
            <input
              type="text"
              required
              value={newMaterial.title}
              onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="e.g. Unit 4: Memory Hierarchy Handout"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Description</label>
            <textarea
              rows={2}
              value={newMaterial.description}
              onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Subject</label>
              <select
                required
                value={newMaterial.subjectId}
                onChange={(e) => setNewMaterial({ ...newMaterial, subjectId: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="">Select Subject</option>
                {assignedClasses.map((c) => (
                  <option key={c.assignmentId} value={c.subjectId}>
                    {c.subjectCode} - {c.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">Format</label>
              <select
                value={newMaterial.fileType}
                onChange={(e) => setNewMaterial({ ...newMaterial, fileType: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white"
              >
                <option value="PDF">PDF Document</option>
                <option value="PPT">Presentation (PPT)</option>
                <option value="DOC">Word Document (DOC)</option>
                <option value="LINK">External Link</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">File Path or Document Link</label>
            <input
              type="text"
              required
              value={newMaterial.fileUrl}
              onChange={(e) => setNewMaterial({ ...newMaterial, fileUrl: e.target.value })}
              className="w-full p-2.5 border rounded-xl"
              placeholder="/materials/unit-4-memory.pdf"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddMaterialModal(false)}
              className="px-4 py-2 border rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-bcet-navy text-white font-bold rounded-xl"
            >
              Upload Material
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
