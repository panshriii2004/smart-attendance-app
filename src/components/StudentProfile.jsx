import { useContext, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
import { ArrowLeft, User, GraduationCap, Calendar, Activity, CheckCircle, XCircle } from 'lucide-react';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, globalAttendance } = useContext(StudentContext);

  // Find the exact student
  const student = students.find(s => s.id === id);

  // Calculate overall AND subject-wise attendance
  const attendanceStats = useMemo(() => {
    if (!student) return { total: 0, present: 0, absent: 0, percentage: 0, subjectBreakdown: {} };

    let totalPresent = 0;
    let totalAbsent = 0;
    const subjectBreakdown = {};

    // Loop through every single class session in the database
    globalAttendance.forEach(session => {
      if (session.branch === student.branch && session.semester === student.semester) {
        // Look up the specific student's roll number in the Firebase dictionary
        const status = session.records?.[student.rollNumber];
        
        if (status) {
          // ✅ NEW: If the record is old and has no subject, label it clearly!
          const subjName = session.subject ? session.subject : 'Old Records (Uncategorized)';
          
          // Create the subject bucket if it doesn't exist yet
          if (!subjectBreakdown[subjName]) {
            subjectBreakdown[subjName] = { present: 0, absent: 0, total: 0 };
          }

          // Add to the specific subject count
          subjectBreakdown[subjName].total++;

          if (status === 'Present') {
            subjectBreakdown[subjName].present++;
            totalPresent++; // Add to overall total
          } else if (status === 'Absent') {
            subjectBreakdown[subjName].absent++;
            totalAbsent++; // Add to overall total
          }
        }
      }
    });

    // Calculate percentages for each individual subject
    Object.keys(subjectBreakdown).forEach(key => {
      const sub = subjectBreakdown[key];
      sub.percentage = sub.total === 0 ? 0 : Math.round((sub.present / sub.total) * 100);
    });

    const total = totalPresent + totalAbsent;
    const percentage = total === 0 ? 0 : Math.round((totalPresent / total) * 100);

    return { total, present: totalPresent, absent: totalAbsent, percentage, subjectBreakdown };
  }, [student, globalAttendance]);

  if (!student) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-bold">Student not found.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 font-bold">Go Back</button>
      </div>
    );
  }

  const marksList = Object.entries(student.marks || {});

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="w-full max-w-md p-6 pb-6 flex flex-col bg-white shadow-sm z-20 sticky top-0">
        <div className="w-full flex items-center justify-between mb-6">
            <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold transition-colors">
                <ArrowLeft size={16} className="mr-1" /> Back
            </button>
            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
              {student.branch} • {student.semester}
            </span>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-linear-to-br from-blue-100 to-indigo-50 text-blue-600 rounded-full flex items-center justify-center shadow-inner border-2 border-white outline-1 outline-gray-200 shrink-0">
                <User size={36} />
            </div>
            <div>
                <h1 className="text-2xl font-black text-gray-800 leading-tight mb-1">{student.name}</h1>
                <p className="text-sm font-black text-gray-400 tracking-wider">{student.rollNumber}</p>
            </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md p-4 space-y-6 mt-2">
        
        {/* --- ATTENDANCE OVERVIEW --- */}
        <section>
            <h3 className="text-sm font-black text-gray-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                <Calendar size={18} className="text-blue-500"/> Overall Attendance
            </h3>
            
            {/* Overall Summary Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
                <div className="flex items-end justify-between mb-4">
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Classes</p>
                        <p className="text-2xl font-black text-gray-800">{attendanceStats.total}</p>
                    </div>
                    <div className="text-right">
                        <span className={`text-3xl font-black ${attendanceStats.percentage >= 75 ? 'text-green-500' : 'text-red-500'}`}>
                            {attendanceStats.percentage}%
                        </span>
                    </div>
                </div>

                <div className="w-full bg-gray-100 rounded-full h-3 mb-4 overflow-hidden flex">
                    <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${(attendanceStats.present / Math.max(attendanceStats.total, 1)) * 100}%` }}></div>
                    <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${(attendanceStats.absent / Math.max(attendanceStats.total, 1)) * 100}%` }}></div>
                </div>

                <div className="flex gap-2">
                    <div className="flex-1 bg-green-50 border border-green-100 rounded-xl p-3 flex items-center gap-3">
                        <CheckCircle size={20} className="text-green-600" />
                        <div>
                            <p className="text-[10px] font-bold text-green-600/70 uppercase">Present</p>
                            <p className="text-lg font-black text-green-700 leading-none">{attendanceStats.present}</p>
                        </div>
                    </div>
                    <div className="flex-1 bg-red-50 border border-red-100 rounded-xl p-3 flex items-center gap-3">
                        <XCircle size={20} className="text-red-600" />
                        <div>
                            <p className="text-[10px] font-bold text-red-600/70 uppercase">Absent</p>
                            <p className="text-lg font-black text-red-700 leading-none">{attendanceStats.absent}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ✅ Subject-Wise Breakdown List */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider pl-1 mb-2">Subject Breakdown</h4>
              
              {Object.keys(attendanceStats.subjectBreakdown).length === 0 ? (
                 <p className="text-sm text-gray-400 italic text-center py-2">No attendance data available.</p>
              ) : (
                Object.entries(attendanceStats.subjectBreakdown).map(([subject, stats]) => (
                  <div key={subject} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between">
                    <div>
                        <h4 className="font-bold text-gray-800 text-sm">{subject}</h4>
                        <p className="text-[11px] font-bold text-gray-500 mt-1 flex gap-2">
                            <span className="text-green-600">{stats.present} Present</span>
                            <span className="text-gray-300">|</span>
                            <span className="text-red-500">{stats.absent} Absent</span>
                        </p>
                    </div>
                    <div className="text-right shrink-0">
                        <span className={`text-lg font-black ${stats.percentage >= 75 ? 'text-green-500' : 'text-red-500'}`}>
                            {stats.percentage}%
                        </span>
                    </div>
                  </div>
                ))
              )}
            </div>
        </section>

        {/* --- ACADEMIC PERFORMANCE (MARKS) --- */}
        <section>
            <h3 className="text-sm font-black text-gray-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                <GraduationCap size={18} className="text-purple-500"/> Academic Performance
            </h3>

            {marksList.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
                    <Activity size={32} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500 font-medium text-sm">No marks have been recorded for this student yet.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {marksList.map(([subject, marks]) => (
                        <div key={subject} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-slate-800 p-3 px-4">
                                <h4 className="font-bold text-white text-sm">{subject}</h4>
                            </div>
                            <div className="flex divide-x divide-gray-100">
                                <div className="flex-1 p-3 text-center bg-gray-50/50">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">CT-1</p>
                                    <p className="font-black text-gray-800">{marks.ct1 || '-'}</p>
                                </div>
                                <div className="flex-1 p-3 text-center bg-gray-50/50">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">CT-2</p>
                                    <p className="font-black text-gray-800">{marks.ct2 || '-'}</p>
                                </div>
                                <div className="flex-1 p-3 text-center bg-purple-50/50">
                                    <p className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-1">Internal</p>
                                    <p className="font-black text-purple-700">{marks.internal || '-'}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>

      </main>
    </div>
  );
}