import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { StudentContext } from '../context/StudentContext';
import { LogOut, ShieldAlert, Users, Building, ChevronRight, BarChart3, Activity } from 'lucide-react';

export default function AdminDashboard() {
  const { currentUser, logout } = useContext(AuthContext);
  const { students, globalAttendance } = useContext(StudentContext);
  const navigate = useNavigate();

  // --- CALCULATE ADMIN METRICS ---
  const totalStudents = students.length;
  const uniqueBranches = [...new Set(students.map(s => s.branch))];
  
  // Calculate today's overall college attendance
  const today = new Date().toISOString().split('T')[0];
  const todaysRecords = globalAttendance.filter(a => a.date === today);
  
  let totalPresentToday = 0;
  let totalAbsentToday = 0;
  
  todaysRecords.forEach(session => {
    session.records.forEach(record => {
      if (record.status === 'Present') totalPresentToday++;
      if (record.status === 'Absent') totalAbsentToday++;
    });
  });

  const totalSwipesToday = totalPresentToday + totalAbsentToday;
  const attendancePercentage = totalSwipesToday === 0 ? 0 : Math.round((totalPresentToday / totalSwipesToday) * 100);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-full max-w-md mx-auto mt-6 p-4 pb-24">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 bg-slate-900 p-4 rounded-2xl shadow-lg border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-500/20 text-amber-500 rounded-full flex items-center justify-center font-black text-xl shadow-inner border border-amber-500/30">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">{currentUser.name}</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">System Control</p>
          </div>
        </div>
        <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors">
          <LogOut size={20} />
        </button>
      </div>

      {/* Stats Overview */}
      <h3 className="text-lg font-black text-gray-800 mb-3 px-2 flex items-center gap-2">
        <Activity size={20} className="text-blue-600"/> College Overview
      </h3>
      
      <div className="grid grid-cols-2 gap-3 mb-8">
        {/* Total Students Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Users size={16} /> <span className="text-xs font-bold uppercase tracking-wider">Total Enrolled</span>
            </div>
            <span className="text-3xl font-black text-gray-800">{totalStudents}</span>
        </div>

        {/* Today's Attendance Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center relative overflow-hidden">
            <div className="flex items-center gap-2 text-gray-500 mb-2 z-10">
                <BarChart3 size={16} /> <span className="text-xs font-bold uppercase tracking-wider">Today's Att.</span>
            </div>
            <span className="text-3xl font-black text-gray-800 z-10">{attendancePercentage}%</span>
            
            {/* Background progress bar based on percentage */}
            <div className="absolute bottom-0 left-0 h-1 bg-green-500 transition-all" style={{ width: `${attendancePercentage}%` }}></div>
        </div>
      </div>

      {/* Department Quick Access */}
      <h3 className="text-lg font-black text-gray-800 mb-3 px-2 flex items-center gap-2">
        <Building size={20} className="text-blue-600"/> Department Management
      </h3>
      <div className="space-y-3 mb-8">
        {uniqueBranches.length === 0 ? (
           <p className="text-sm text-gray-500 px-2">No departments active yet. Add students to create departments.</p>
        ) : (
          uniqueBranches.map((branch, index) => {
            const studentsInBranch = students.filter(s => s.branch === branch).length;
            
            return (
              <button 
                key={index}
                // Links directly to the Directory for full control
                onClick={() => navigate(`/directory/${branch}`)} 
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all group text-left"
              >
                <div>
                  <h4 className="font-bold text-gray-800">{branch} Department</h4>
                  <p className="text-xs font-bold text-gray-500 mt-1 bg-gray-50 inline-block px-2 py-0.5 rounded border border-gray-100">{studentsInBranch} Students</p>
                </div>
                <div className="bg-blue-50 p-2 rounded-full text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <ChevronRight size={18} />
                </div>
              </button>
            );
          })
        )}
      </div>

    </div>
  );
}