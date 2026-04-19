import { useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
import { AuthContext } from '../context/AuthContext';
import { ArrowLeft, Calendar, Check, X, User, Clock } from 'lucide-react';

export default function DailyRecord() {
  const { date } = useParams();
  const navigate = useNavigate();
  const { globalAttendance, students } = useContext(StudentContext);
  const { currentUser } = useContext(AuthContext);

  const displayDate = new Date(date).toLocaleDateString(undefined, { 
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' 
  });

 // ✅ NEW WAY (Locked to current professor, but lets Admin see everything)
const rawDayRecords = globalAttendance.filter(a => {
  const isSameDate = a.date === date;
  const isMyRecord = a.professorName === currentUser.name;
  
  // If they are an Admin, they see everything. Otherwise, they only see their own.
  const hasAccess = currentUser.role === 'Admin' || isMyRecord; 
  
  return isSameDate && hasAccess;
});

  const classCounts = {};
  const dayRecords = rawDayRecords.map(session => {
    const key = `${session.branch}-${session.semester}`;
    classCounts[key] = (classCounts[key] || 0) + 1;
    return { ...session, periodNumber: classCounts[key] };
  });

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-50 pb-24">
      <header className="w-full max-w-md p-6 pb-4 flex flex-col bg-white shadow-sm z-20 sticky top-0">
        <div className="w-full flex items-center justify-between mb-4">
            <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold transition-colors">
                <ArrowLeft size={16} className="mr-1" /> Back
            </button>
            <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                <Calendar size={18} />
            </div>
        </div>
        <h1 className="text-2xl font-black text-gray-800 leading-tight">Daily Record</h1>
        <p className="text-sm font-bold text-gray-500 mt-1">{displayDate}</p>
      </header>

      <main className="flex-1 w-full max-w-md p-4">
        {dayRecords.length === 0 ? (
          <div className="text-center w-full mt-20 px-4">
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No Records Found</h2>
            <p className="text-gray-500">There is no attendance data recorded for your classes on this date.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {dayRecords.map((session, idx) => {
              // ✅ NEW WAY: Convert dictionary { "CS-101": "Present" } to array [{rollNumber: "CS-101", status: "Present"}]
              const recordEntries = Object.entries(session.records || {}).map(([rollNumber, status]) => ({ rollNumber, status }));
              
              const presentRecords = recordEntries.filter(r => r.status === 'Present');
              const absentRecords = recordEntries.filter(r => r.status === 'Absent');

              return (
                <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  
                  <div className="bg-slate-800 px-5 py-4 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-black text-white text-lg flex items-center gap-2">
                           {session.subject || 'Class Session'}
                           <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-md border border-blue-400/20 uppercase tracking-wide">
                             Period {session.periodNumber}
                           </span>
                        </h3>
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-slate-300 text-xs font-bold">
                          {session.branch} - {session.semester}
                        </p>
                        {session.timestamp && (
                          <p className="text-slate-400 text-xs font-medium flex items-center gap-1">
                            <Clock size={12} /> {session.timestamp}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="p-5">
                    {/* ABSENT STUDENTS */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
                        <span className="text-sm font-black text-red-600 uppercase tracking-wider flex items-center gap-1.5"><X size={16} strokeWidth={3}/> Absent</span>
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">{absentRecords.length}</span>
                      </div>
                      
                      {absentRecords.length === 0 ? (
                         <p className="text-sm text-gray-400 font-medium italic">Perfect attendance! No students were absent.</p>
                      ) : (
                        <div className="space-y-2">
                          {absentRecords.map(record => {
                            // ✅ NEW WAY: Find student by rollNumber
                            const student = students.find(s => s.rollNumber === record.rollNumber);
                            if (!student) return null;
                            return (
                              <div key={student.id} className="flex items-center gap-3 p-2 bg-red-50/50 rounded-lg">
                                <div className="w-8 h-8 rounded-full bg-white border border-red-100 flex items-center justify-center shrink-0">
                                   <User size={14} className="text-red-400" />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-gray-800">{student.name}</p>
                                  <p className="text-xs text-red-500 font-bold">{student.rollNumber}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>

                    {/* PRESENT STUDENTS */}
                    <div>
                      <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
                        <span className="text-sm font-black text-green-600 uppercase tracking-wider flex items-center gap-1.5"><Check size={16} strokeWidth={3}/> Present</span>
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{presentRecords.length}</span>
                      </div>
                      
                      {presentRecords.length === 0 ? (
                         <p className="text-sm text-gray-400 font-medium italic">No students were present.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {presentRecords.map(record => {
                            // ✅ NEW WAY: Find student by rollNumber
                            const student = students.find(s => s.rollNumber === record.rollNumber);
                            if (!student) return null;
                            return (
                              <span key={student.id} className="bg-gray-50 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-1.5">
                                {student.rollNumber}
                              </span>
                            )
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}