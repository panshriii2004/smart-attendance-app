import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { StudentContext } from '../context/StudentContext';
import { BookOpen, LogOut, ChevronRight, Calendar as CalendarIcon, ChevronLeft, Check, FileEdit, Table2, Search, User, X } from 'lucide-react'; // ✅ Imported Search, User, and X icons

const getLocalDateStr = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function ProfessorDashboard() {
  const { currentUser, logout } = useContext(AuthContext);
  // ✅ NEW: Pulled in 'students' from Context so we can search the entire database
  const { globalAttendance, students } = useContext(StudentContext);
  const navigate = useNavigate();

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [searchTerm, setSearchTerm] = useState(''); // ✅ NEW: Search state

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const startingDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay(); 

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // ✅ NEW: Global filtering logic
  const filteredStudents = searchTerm.trim() === '' ? [] : students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-md mx-auto mt-6 p-4 pb-24">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black text-xl shadow-inner">
            {currentUser.name.charAt(4) || currentUser.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-black text-gray-800">{currentUser.name}</h2>
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">{currentUser.department}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
          <LogOut size={20} />
        </button>
      </div>

      {/* ✅ NEW: Global Student Search Bar */}
      <div className="relative mb-8">
        <Search size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder="Global search: Roll No or Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-xl py-4 pl-12 pr-10 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700 shadow-sm transition-all"
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')} 
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* ✅ NEW: Dynamic View Area (Shows Search Results OR Normal Dashboard) */}
      {searchTerm !== '' ? (
        
        /* --- SEARCH RESULTS VIEW --- */
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h3 className="text-xs font-bold text-gray-400 px-3 py-2 mb-1 uppercase tracking-wider">Search Results ({filteredStudents.length})</h3>
          
          {filteredStudents.length === 0 ? (
            <div className="p-6 text-center text-gray-400 font-medium">No students found matching "{searchTerm}"</div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map(student => (
                <div 
  key={student.id} 
  onClick={() => navigate(`/student/${student.id}`)}
  className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition-colors cursor-pointer"
>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
                      <User size={18} className="text-gray-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 leading-tight">{student.name}</h4>
                      <p className="text-xs font-black text-blue-500 tracking-wide">{student.rollNumber}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-gray-600 bg-gray-200/50 px-2 py-0.5 rounded-md inline-block mb-1">{student.branch}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase block">{student.semester}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      ) : (
        
        /* --- NORMAL DASHBOARD VIEW --- */
        <>
          {/* QUICK ACTIONS: CLASSES */}
          <h3 className="text-lg font-black text-gray-800 mb-3 px-2 flex items-center gap-2">
            <BookOpen size={20} className="text-blue-500"/> Your Classes
          </h3>
          <div className="space-y-4 mb-8">
            {currentUser.assignedClasses.map((cls, index) => (
              <div key={index} className="w-full p-4 bg-white rounded-2xl shadow-sm border border-gray-100 group text-left overflow-hidden">
                <div className="mb-4">
                  <h4 className="font-bold text-gray-800 text-lg">{cls.subject}</h4>
                  <p className="text-xs font-bold text-gray-500 mt-1 bg-gray-50 inline-block px-2 py-0.5 rounded border border-gray-100">{cls.branch} • {cls.semester}</p>
                </div>
                
                {/* Split Action Buttons */}
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    
<button 
  onClick={() => navigate(`/attendance/${cls.branch}/${cls.semester}/${cls.subject}`)} 
  className="flex-1 bg-blue-50 text-blue-600 font-bold py-2.5 rounded-xl hover:bg-blue-600 hover:text-white transition-colors text-sm flex justify-center items-center gap-1.5"
>
                        <Check size={16} strokeWidth={3}/> Attendance
                      </button>
                      <button 
                        onClick={() => navigate(`/marks/${cls.branch}/${cls.semester}/${cls.subject}`)} 
                        className="flex-1 bg-purple-50 text-purple-600 font-bold py-2.5 rounded-xl hover:bg-purple-600 hover:text-white transition-colors text-sm flex justify-center items-center gap-1.5"
                      >
                        <FileEdit size={16} strokeWidth={3}/> Manage Marks
                      </button>
                  </div>
                  
                  <button 
                    onClick={() => navigate(`/report/${cls.branch}/${cls.semester}/${cls.subject}`)} 
                    className="w-full bg-slate-50 text-slate-700 font-bold py-2.5 rounded-xl hover:bg-slate-800 hover:text-white transition-colors text-sm flex justify-center items-center gap-1.5 border border-slate-200 hover:border-slate-800"
                  >
                    <Table2 size={16} strokeWidth={3}/> View Master Register
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Calendar Section */}
          <h3 className="text-lg font-black text-gray-800 mb-3 px-2 flex items-center gap-2">
            <CalendarIcon size={20} className="text-blue-500"/> Attendance History
          </h3>
          
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-md text-gray-600"><ChevronLeft size={20}/></button>
              <h4 className="font-bold text-gray-800">
                {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h4>
              <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-md text-gray-600"><ChevronRight size={20}/></button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <div key={day} className="text-xs font-bold text-gray-400">{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: startingDay }).map((_, i) => <div key={`empty-${i}`} />)}
              
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const currentDateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), dayNum);
                const dateStr = getLocalDateStr(currentDateObj);
                
                // ✅ NEW WAY (Strictly locked to the logged-in professor)
const hasData = globalAttendance.some(a => 
  a.date === dateStr && 
  a.professorName === currentUser.name && 
  currentUser.assignedClasses.some(c => c.branch === a.branch && c.semester === a.semester)
);
                const isToday = getLocalDateStr(today) === dateStr;

                return (
                  <button 
                    key={dayNum}
                    onClick={() => navigate(`/history/${dateStr}`)}
                    className={`relative h-10 w-full rounded-lg flex items-center justify-center text-sm font-bold transition-all hover:bg-blue-50 text-gray-700
                      ${isToday ? 'border-2 border-blue-200 text-blue-600' : ''}
                    `}
                  >
                    {dayNum}
                    {hasData && (
                      <div className="absolute bottom-1 w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}