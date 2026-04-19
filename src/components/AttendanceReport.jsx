import { useState, useContext, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
// ✅ NEW: Imported AuthContext
import { AuthContext } from '../context/AuthContext'; 
import { ArrowLeft, Table2, ChevronLeft, ChevronRight } from 'lucide-react';

const getLocalDateStr = (year, monthIndex, day) => {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

export default function AttendanceReport() {
  const { branch, semester, subject } = useParams();
  const navigate = useNavigate();
  const { students, globalAttendance } = useContext(StudentContext);
  // ✅ NEW: Extracted currentUser so the file knows who is logged in!
  const { currentUser } = useContext(AuthContext); 

  const classStudents = students.filter(s => s.branch === branch && s.semester === semester);

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const { columns, attendanceMap } = useMemo(() => {
    // ✅ Locked down using the newly imported currentUser
    const monthSessions = globalAttendance.filter(a => {
      const sessionDate = new Date(a.date);
      return (
        a.branch === branch && 
        a.semester === semester && 
        a.professorName === currentUser.name && 
        sessionDate.getMonth() === monthIndex &&
        sessionDate.getFullYear() === year
      );
    });

    const cols = [];
    const map = {}; 

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = getLocalDateStr(year, monthIndex, day);
      const sessionsOnDay = monthSessions.filter(s => s.date === dateStr);

      if (sessionsOnDay.length <= 1) {
        const colId = `${dateStr}_0`;
        cols.push({ id: colId, label: String(day), dateStr });
        
        if (sessionsOnDay.length === 1) {
          map[colId] = sessionsOnDay[0].records || {};
        }
      } else {
        sessionsOnDay.forEach((session, idx) => {
          const letter = String.fromCharCode(97 + idx); 
          const colId = `${dateStr}_${idx}`;
          cols.push({ id: colId, label: `${day}(${letter})`, dateStr });

          map[colId] = session.records || {};
        });
      }
    }

    return { columns: cols, attendanceMap: map };
  }, [globalAttendance, branch, semester, monthIndex, year, daysInMonth, currentUser.name]);

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-50 pb-24">
      <header className="w-full max-w-4xl p-6 pb-4 flex flex-col bg-white shadow-sm z-20 sticky top-0">
        <div className="w-full flex items-center justify-between mb-4">
            <button onClick={() => navigate('/')} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold transition-colors">
                <ArrowLeft size={16} className="mr-1" /> Back
            </button>
            <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md border border-indigo-100">
              {branch} - {semester}
            </span>
        </div>
        <h1 className="text-2xl font-black text-gray-800 leading-tight flex items-center gap-2">
            <Table2 size={24} className="text-indigo-600" /> Monthly Register
        </h1>
        <p className="text-sm font-bold text-gray-500 mt-1">{subject}</p>
        
        <div className="flex justify-between items-center mt-6 bg-gray-50 p-2 rounded-xl border border-gray-200">
          <button onClick={prevMonth} className="p-2 hover:bg-white rounded-lg text-gray-600 shadow-sm"><ChevronLeft size={20}/></button>
          <h4 className="font-bold text-gray-800 tracking-wide uppercase">
            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h4>
          <button onClick={nextMonth} className="p-2 hover:bg-white rounded-lg text-gray-600 shadow-sm"><ChevronRight size={20}/></button>
        </div>
      </header>

      <main className="w-full max-w-4xl p-4">
        {classStudents.length === 0 ? (
          <div className="text-center mt-20 text-gray-500 font-medium">No students enrolled in this class.</div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-max">
                <thead>
                  <tr className="bg-slate-800 text-white border-b border-gray-200">
                    <th className="p-4 sticky left-0 bg-slate-900 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.1)] min-w-45">
                      Student Details
                    </th>
                    {columns.map(col => (
                      <th key={col.id} className="p-3 text-center text-xs font-bold border-l border-slate-700 min-w-11.25">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {classStudents.map((student, index) => (
                    <tr key={student.id} className={`hover:bg-indigo-50/50 transition-colors ${index !== classStudents.length - 1 ? 'border-b border-gray-100' : ''}`}>
                      
                      <td className="p-4 sticky left-0 bg-white z-10 shadow-[2px_0_5px_rgba(0,0,0,0.05)] border-r border-gray-100">
                        <div className="font-bold text-gray-800 text-sm whitespace-nowrap">{student.name}</div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-wider">{student.rollNumber}</div>
                      </td>

                      {columns.map(col => {
                        const status = attendanceMap[col.id]?.[student.rollNumber];

                        let cellStyle = "text-gray-300"; 
                        let cellContent = "-";

                        if (status === 'Present') {
                          cellStyle = "bg-green-50 text-green-600 font-black";
                          cellContent = "P";
                        } else if (status === 'Absent') {
                          cellStyle = "bg-red-50 text-red-600 font-black";
                          cellContent = "A";
                        }

                        return (
                          <td key={col.id} className={`p-2 text-center border-l border-gray-100 ${cellStyle}`}>
                            {cellContent}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}