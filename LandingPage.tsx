import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CheckSquare,
  Award,
  FileText,
  Clock,
  Bell,
  BarChart3,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Header } from '../../components/common/Header';
import { Footer } from '../../components/common/Footer';
import { Notice } from '../../types';
import { api } from '../../services/api';

export const LandingPage: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    api
      .get<{ success: boolean; data: Notice[] }>('/notices?publishedOnly=true')
      .then((res) => {
        if (res.success && res.data) {
          setNotices(res.data.slice(0, 3));
        }
      })
      .catch(() => {});
  }, []);

  const features = [
    {
      title: 'Student Information Management',
      desc: 'Centralized student repository tracking academic history, section allotments, and semester progress.',
      icon: Users,
    },
    {
      title: 'Smart Attendance Management',
      desc: 'Real-time class session logging with automated percentage computations and mandatory 75% threshold alerts.',
      icon: CheckSquare,
    },
    {
      title: 'Examination & Results',
      desc: 'Structured evaluation system managing mid-terms, final exams, automated scorecards, and grade rankings.',
      icon: Award,
    },
    {
      title: 'Assignment Management',
      desc: 'End-to-end task workflow enabling faculty to assign coursework, review student submissions, and deliver grades.',
      icon: FileText,
    },
    {
      title: 'Academic Timetable',
      desc: 'Interactive weekly schedules for lecture halls, laboratories, and faculty allocations.',
      icon: Clock,
    },
    {
      title: 'Notices & Circulars',
      desc: 'Instant official institutional announcements segmented by academic, examination, and campus categories.',
      icon: Bell,
    },
    {
      title: 'Performance Analytics',
      desc: 'Departmental metrics, semester distributions, and academic trend visualizations for leadership decision-making.',
      icon: BarChart3,
    },
    {
      title: 'Faculty Workload Management',
      desc: 'Streamlined subject allocation, class section assignments, and faculty workload balance tracking.',
      icon: GraduationCap,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bcet-bg">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-slate-50 to-bcet-bg">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-bcet-cyan/10 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-0 -ml-20 w-80 h-80 rounded-full bg-bcet-blue/5 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-bcet-blue">
                <Sparkles className="w-3.5 h-3.5 text-bcet-cyan" />
                <span>Next-Gen Academic Automation • BCET Durgapur</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-bcet-navy tracking-tight leading-[1.12]">
                Smart Academic Management for a{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-bcet-blue to-bcet-cyan">
                  Smarter Campus
                </span>
              </h1>

              <p className="text-base sm:text-lg text-bcet-muted max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                BCET Academic Automation System brings students, faculty, and academic administration together
                through one secure, intelligent, and easy-to-use digital platform.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-bcet-navy hover:bg-bcet-hover text-white px-7 py-3.5 rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg"
                >
                  Access Portal
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#portals"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-bcet-navy px-7 py-3.5 rounded-xl font-semibold text-sm border border-slate-200 shadow-sm transition-all"
                >
                  Explore Portals
                </a>
              </div>

              {/* Verified Features Pills */}
              <div className="pt-6 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-bcet-muted font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Role-Based Access Control</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Automated 75% Attendance Formula</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Integrated Examination & Result Publishing</span>
                </div>
              </div>
            </div>

            {/* Right Column: Portal Preview Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200/90 relative">
                  <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-bcet-navy text-bcet-cyan flex items-center justify-center font-bold text-sm">
                        BCET
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-bcet-text">Live Academic Session</h4>
                        <span className="text-xs text-bcet-muted">Academic Year 2026-2027</span>
                      </div>
                    </div>
                    <span className="bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-emerald-200">
                      Active
                    </span>
                  </div>

                  <div className="py-5 space-y-4">
                    {/* Attendance Metric */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                        <span className="text-slate-600">Student Aggregate Attendance</span>
                        <span className="text-emerald-600 font-bold">87.5% (Eligible)</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: '87.5%' }}></div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                        <span>Attended: 14 classes</span>
                        <span>Threshold: 75%</span>
                      </div>
                    </div>

                    {/* Quick schedule peek */}
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Today's Scheduled Sessions
                      </div>
                      <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-bcet-navy">CS501: DBMS Theory</div>
                          <div className="text-[11px] text-slate-500">Dr. Subhash Dey • Room 301</div>
                        </div>
                        <span className="text-xs font-medium text-bcet-blue bg-white px-2 py-0.5 rounded-lg border border-blue-200">
                          09:30 AM
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-bcet-text">CS503: Operating Systems</div>
                          <div className="text-[11px] text-slate-500">Prof. Ananya Sen • Room 301</div>
                        </div>
                        <span className="text-xs font-medium text-slate-600 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                          11:45 AM
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to="/login"
                      className="w-full py-2.5 bg-bcet-blue hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      Launch Campus Dashboard
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About the System */}
      <section id="about" className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-bcet-blue">
              About The System
            </h2>
            <h3 className="text-3xl font-bold text-bcet-navy tracking-tight">
              An Integrated Digital Ecosystem for Academic Excellence
            </h3>
            <p className="text-sm sm:text-base text-bcet-muted leading-relaxed">
              Designed specifically for Bengal College of Engineering and Technology, Durgapur, this system replaces
              fragmented paper registers and isolated spreadsheets with a single, verifiable digital ERP.
              Every activity—from daily class attendance to examination marks publishing—is tracked with complete
              audit trails.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-bcet-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-bcet-blue">
              Core Capabilities
            </h2>
            <h3 className="text-3xl font-bold text-bcet-navy tracking-tight">
              Comprehensive Tools for College Management
            </h3>
            <p className="text-sm text-bcet-muted">
              Built to meet the demands of undergraduate and postgraduate academic programs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-bcet-blue flex items-center justify-center mb-5 group-hover:bg-bcet-navy group-hover:text-bcet-cyan transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-bcet-text mb-2 tracking-tight">
                    {f.title}
                  </h4>
                  <p className="text-xs text-bcet-muted leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-bcet-blue">Workflow</h2>
            <h3 className="text-3xl font-bold text-bcet-navy tracking-tight">
              Three Simple Steps to Campus Automation
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-bcet-bg rounded-2xl p-8 border border-slate-200 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-bcet-navy text-white font-extrabold flex items-center justify-center text-lg">
                1
              </div>
              <h4 className="text-lg font-bold text-bcet-navy">Secure Institutional Login</h4>
              <p className="text-xs text-bcet-muted leading-relaxed">
                Log in via your assigned college email credentials with role-based dashboard routing for Students,
                Faculty, and Administrators.
              </p>
            </div>

            <div className="bg-bcet-bg rounded-2xl p-8 border border-slate-200 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-bcet-blue text-white font-extrabold flex items-center justify-center text-lg">
                2
              </div>
              <h4 className="text-lg font-bold text-bcet-navy">Manage Academic Activities</h4>
              <p className="text-xs text-bcet-muted leading-relaxed">
                Take attendance, submit assignments, enter internal evaluation marks, and access departmental study
                notes in real-time.
              </p>
            </div>

            <div className="bg-bcet-bg rounded-2xl p-8 border border-slate-200 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-bcet-cyan text-bcet-navy font-extrabold flex items-center justify-center text-lg">
                3
              </div>
              <h4 className="text-lg font-bold text-bcet-navy">Track Academic Progress</h4>
              <p className="text-xs text-bcet-muted leading-relaxed">
                Review automated attendance percentages, print official semester scorecards, and monitor compliance
                instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* User Portals Section */}
      <section id="portals" className="py-20 bg-bcet-bg border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-bcet-blue">Access Points</h2>
            <h3 className="text-3xl font-bold text-bcet-navy tracking-tight">Dedicated User Portals</h3>
            <p className="text-sm text-bcet-muted">
              Select your institutional role to enter your specialized dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Student Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-bcet-navy">Student Portal</h4>
                <p className="text-xs text-bcet-muted leading-relaxed">
                  Track your personal attendance records, download digital examination scorecards, submit weekly
                  assignments, and view class timetables.
                </p>
                <ul className="text-xs text-slate-600 space-y-2 pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Live 75% Attendance Progress</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Published Results & Scorecards</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Study Materials & Handouts</span>
                  </li>
                </ul>
              </div>
              <div className="pt-8">
                <Link
                  to="/login?role=STUDENT"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold text-xs shadow-sm transition-colors"
                >
                  Student Sign In
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Faculty Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-bcet-blue flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-bcet-navy">Faculty Portal</h4>
                <p className="text-xs text-bcet-muted leading-relaxed">
                  Mark daily attendance for authorized classes, evaluate assignments, grade examination assessments,
                  and share course materials.
                </p>
                <ul className="text-xs text-slate-600 space-y-2 pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-bcet-blue" />
                    <span>Fast Class Attendance Marker</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-bcet-blue" />
                    <span>Assessment Marks Entry</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-bcet-blue" />
                    <span>Assignment Grading & Feedback</span>
                  </li>
                </ul>
              </div>
              <div className="pt-8">
                <Link
                  to="/login?role=FACULTY"
                  className="w-full inline-flex items-center justify-center gap-2 bg-bcet-blue hover:bg-blue-700 text-white py-3 rounded-xl font-semibold text-xs shadow-sm transition-colors"
                >
                  Faculty Sign In
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Administrator Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-bcet-navy flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-bcet-navy">Administrator Portal</h4>
                <p className="text-xs text-bcet-muted leading-relaxed">
                  Full control over departments, courses, student/faculty accounts, academic sessions, timetable
                  allocations, and institutional audit logs.
                </p>
                <ul className="text-xs text-slate-600 space-y-2 pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-bcet-navy" />
                    <span>Student & Faculty Provisioning</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-bcet-navy" />
                    <span>Official Result Publishing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-bcet-navy" />
                    <span>CSV Reports & Security Logs</span>
                  </li>
                </ul>
              </div>
              <div className="pt-8">
                <Link
                  to="/login?role=ADMIN"
                  className="w-full inline-flex items-center justify-center gap-2 bg-bcet-navy hover:bg-bcet-hover text-white py-3 rounded-xl font-semibold text-xs shadow-sm transition-colors"
                >
                  Administrator Sign In
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Notices Feed Preview */}
      {notices.length > 0 && (
        <section className="py-16 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-bcet-blue">Bulletins</h2>
                <h3 className="text-2xl font-bold text-bcet-navy">Latest Institutional Notices</h3>
              </div>
              <Link to="/login" className="text-xs font-semibold text-bcet-blue hover:underline">
                View all in portal &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="p-6 rounded-2xl bg-bcet-bg border border-slate-200 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-bcet-blue uppercase">
                        {n.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(n.publishDate).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-bcet-text leading-snug line-clamp-2">
                      {n.title}
                    </h4>
                    <p className="text-xs text-bcet-muted line-clamp-3 leading-relaxed">
                      {n.content}
                    </p>
                  </div>
                  <div className="pt-4 text-xs font-medium text-bcet-blue">
                    Official College Notice
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="py-16 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <h3 className="text-2xl font-bold text-bcet-navy">Need Technical or Academic Assistance?</h3>
          <p className="text-xs text-bcet-muted max-w-xl mx-auto leading-relaxed">
            Bengal College of Engineering and Technology students and staff encountering login issues or portal
            discrepancies may reach the Academic Administration helpdesk.
          </p>
          <div className="pt-2 text-xs font-semibold text-bcet-blue">
            Helpdesk Email: support@bcet.edu.in • Office Hours: Monday to Friday (9:30 AM – 5:00 PM IST)
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
