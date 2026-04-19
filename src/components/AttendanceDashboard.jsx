import { useState, useContext, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { LayoutGrid, List, Check, X, ArrowLeft, Copy, PlusCircle, User } from 'lucide-react'; 
import SwipeCard from './SwipeCard';
import SwipeListItem from './SwipeListItem';
import { StudentContext } from '../context/StudentContext';
import { AuthContext } from '../context/AuthContext';

const getLocalDateStr = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function AttendanceDashboard() {
  const { students: globalStudents, saveDailyAttendance, globalAttendance } = useContext(StudentContext);
  const { currentUser } = useContext(AuthContext);
  
  // ✅ NEW: Added 'subject' to useParams
  const { branch, semester, subject } = useParams();
  const navigate = useNavigate();
  
  const [pendingStudents, setPendingStudents] = useState([]);
  const [attendanceRecord, setAttendanceRecord] = useState([]);
  const [viewMode, setViewMode] = useState('stack');
  
  const [isTakingAnother, setIsTakingAnother] = useState(false);
  const todayStr = getLocalDateStr(new Date());
  
  // ✅ NEW: Added 'subject' to the filter to ensure multiple lectures don't cross over!
  const todaysPastSessions = globalAttendance.filter(
      a => a.date === todayStr && a.branch === branch && a.semester === semester && a.professorName === currentUser.name && a.subject === subject
  );

  const showPrompt = todaysPastSessions.length > 0 && attendanceRecord.length === 0 && !isTakingAnother;
  
  const classStudents = globalStudents.filter(
    s => s.branch === branch && s.semester === semester
  );
  const totalStudents = classStudents.length;

  useEffect(() => {
    const unmarked = classStudents.filter(
      classStudent => !attendanceRecord.some(record => record.studentId === classStudent.id)
    );
    setPendingStudents(unmarked);
  }, [globalStudents, branch, semester, attendanceRecord]); 

  const markedStudents = attendanceRecord.length;
  const presentCount = attendanceRecord.filter(record => record.status === 'Present').length;
  const absentCount = attendanceRecord.filter(record => record.status === 'Absent').length;

  const handleSwipe = (id, status) => {
    setAttendanceRecord(prev => {
      // ✅ THE ABSOLUTE BLOCKER: 
      // If this student is already in the record, ignore any ghost clicks!
      if (prev.some(record => record.studentId === id)) {
        return prev;
      }
      return [...prev, { studentId: id, status }];
    });
  };

  const handleUndo = () => {
    if (attendanceRecord.length === 0) return;
    setAttendanceRecord(prev => prev.slice(0, -1));
  };

  const handleSubmitToServer = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const localTodayStr = `${year}-${month}-${day}`;
    
    // ✅ NEW: Passed 'subject' into the save function
    saveDailyAttendance(currentUser.name, localTodayStr, branch, semester, subject, attendanceRecord);
    navigate('/');
  };

  const handleDuplicateSession = () => {
    const lastSession = todaysPastSessions[todaysPastSessions.length - 1];
    
    const restoredRecords = Object.entries(lastSession.records || {})
      .map(([rollNumber, status]) => {
        const student = globalStudents.find(s => s.rollNumber === rollNumber);
        if (!student) return null;
        return { studentId: student.id, status };
      })
      .filter(record => record !== null);

    setAttendanceRecord(restoredRecords); 
    setIsTakingAnother(true); 
  };

  const toggleStudentStatus = (studentId) => {
    setAttendanceRecord(prev => prev.map(record => {
      if (record.studentId === studentId) {
        return { ...record, status: record.status === 'Present' ? 'Absent' : 'Present' };
      }
      return record;
    }));
  };

  if (showPrompt) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check size={40} strokeWidth={3} />
            </div>
            <h2 className="text-2xl font-black text-gray-800 mb-2">Multiple Lectures</h2>
            <p className="text-gray-500 mb-8 font-medium">You have already recorded attendance for <strong>{subject}</strong> {todaysPastSessions.length} time(s) today. What would you like to do?</p>

            <div className="space-y-4">
                <button onClick={() => setIsTakingAnother(true)} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
                  <PlusCircle size={20} /> Take New Attendance
                </button>
                <button onClick={handleDuplicateSession} className="w-full flex items-center justify-center gap-2 bg-green-50 text-green-700 border border-green-200 font-bold py-4 rounded-xl hover:bg-green-100 transition-all">
                  <Copy size={20} /> Load Previous Attendance
                </button>
                <button onClick={() => navigate('/')} className="w-full text-gray-400 font-bold py-4 hover:text-gray-600 transition-all">
                  Cancel & Go Back
                </button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full min-h-screen">
      <header className="w-full max-w-md p-6 pb-4 flex flex-col items-center bg-white shadow-sm z-20 shrink-0">
        <div className="w-full flex items-center justify-between mb-4">
            <button onClick={() => navigate('/')} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold transition-colors">
                <ArrowLeft size={16} className="mr-1" /> Back
            </button>
            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-md border border-blue-100">
              {branch} - {semester}
            </span>
        </div>

        <div className="w-full flex flex-col mb-4 text-left">
            {/* ✅ NEW: Displaying the Subject Name in the Header! */}
            <h1 className="text-xl font-bold text-gray-800 leading-tight mb-1">{subject}</h1>
            <p className="text-xs font-bold text-gray-400 tracking-wider uppercase">
                Daily Attendance {isTakingAnother && <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md ml-2">Lecture {todaysPastSessions.length + 1}</span>}
            </p>
        </div>
        
        <div className="w-full flex justify-end items-center">
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button onClick={() => setViewMode('stack')} className={`p-1.5 rounded-md transition-all ${viewMode === 'stack' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}><LayoutGrid size={18} /></button>
                <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}><List size={18} /></button>
            </div>
        </div>
        
        <div className="w-full bg-gray-100 rounded-full h-2 mt-5 overflow-hidden">
          <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: totalStudents === 0 ? '0%' : `${(markedStudents / totalStudents) * 100}%` }}></div>
        </div>

        <div className="w-full flex justify-between items-center mt-3">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">{markedStudents} / {totalStudents} Marked</span>
            <div className="flex gap-2">
                <span className="flex items-center gap-1.5 text-green-700 font-bold bg-green-50 border border-green-100 px-2.5 py-1 rounded-md text-sm shadow-sm"><Check size={14} strokeWidth={3}/> {presentCount}</span>
                <span className="flex items-center gap-1.5 text-red-600 font-bold bg-red-50 border border-red-100 px-2.5 py-1 rounded-md text-sm shadow-sm"><X size={14} strokeWidth={3}/> {absentCount}</span>
            </div>
        </div>
      </header>

      <main className={`flex-1 w-full max-w-md relative flex flex-col ${
          pendingStudents.length === 0 
            ? 'p-4 pb-32' 
            : viewMode === 'list' 
              ? 'overflow-y-auto px-4 py-6 pb-32' 
              : 'items-center justify-center overflow-hidden min-h-125'
      }`}>
        
        {totalStudents === 0 ? (
           <div className="text-center w-full mt-20 px-4">
             <h2 className="text-xl font-bold text-gray-800 mb-2">No Students Found</h2>
             <p className="text-gray-500">Go to the "Add Student" tab to register students for {branch} {semester} before taking attendance.</p>
           </div>
        ) : pendingStudents.length > 0 ? (
          <AnimatePresence>
            {viewMode === 'stack' ? (
              [...pendingStudents].reverse().map((student) => <SwipeCard key={student.id} student={student} onSwipe={handleSwipe} />)
            ) : (
              <div className="w-full pb-20">{pendingStudents.map((student) => <SwipeListItem key={student.id} student={student} onSwipe={handleSwipe} />)}</div>
            )}
          </AnimatePresence>
        ) : (
          
          <div className="w-full flex flex-col bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            
            <div className="p-6 pb-2 text-center shrink-0">
                <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check size={32} strokeWidth={3}/>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-1">Review Attendance</h2>
                <p className="text-gray-500 text-sm mb-4">Tap a status badge below to make corrections.</p>
                
                <div className="flex justify-center gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="text-center w-16">
                        <p className="text-2xl font-black text-green-600">{presentCount}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Present</p>
                    </div>
                    <div className="w-px bg-gray-200"></div>
                    <div className="text-center w-16">
                        <p className="text-2xl font-black text-red-500">{absentCount}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Absent</p>
                    </div>
                </div>
            </div>

            <div className="px-4 py-2 border-t border-b border-gray-50 bg-gray-50/30">
               <div className="space-y-2">
                 {attendanceRecord.map(record => {
                   const student = classStudents.find(s => s.id === record.studentId);
                   if (!student) return null;
                   
                   return (
                     <div key={student.id} className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                            <User size={14} className="text-gray-400" />
                         </div>
                         <div className="flex flex-col text-left">
                           <span className="font-bold text-gray-800 text-sm leading-tight">{student.name}</span>
                           <span className="text-[10px] font-bold text-gray-400">{student.rollNumber}</span>
                         </div>
                       </div>
                       
                       <button 
                         onClick={() => toggleStudentStatus(record.studentId)}
                         className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 border
                           ${record.status === 'Present' 
                             ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' 
                             : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                           }`}
                       >
                         {record.status}
                       </button>
                     </div>
                   );
                 })}
               </div>
            </div>

            <div className="p-4 shrink-0 bg-white">
                <button onClick={handleSubmitToServer} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
                  Submit to Server
                </button>
            </div>
          </div>
        )}
      </main>

      {pendingStudents.length > 0 && (
        <div className="w-full max-w-md p-4 flex justify-center pb-24 z-20 shrink-0">
          <button onClick={handleUndo} disabled={attendanceRecord.length === 0} className="w-full py-3 bg-white text-gray-700 rounded-xl disabled:opacity-50 font-bold border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
            Undo Last Swipe
          </button>
        </div>
      )}
    </div>
  );
}