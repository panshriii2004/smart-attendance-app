import { useState, useContext, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
import { ArrowLeft, Save, User, FileEdit, Search } from 'lucide-react'; // ✅ Imported Search icon

export default function ManageMarks() {
  const { branch, semester, subject } = useParams();
  const navigate = useNavigate();
  const { students, updateStudentMarks } = useContext(StudentContext);
  
  // Filter students for this specific class
  const classStudents = students.filter(s => s.branch === branch && s.semester === semester);
  
  // Local state
  const [markEdits, setMarkEdits] = useState({});
  const [isSaved, setIsSaved] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); // ✅ NEW: Search state

  // Load existing marks into the editable state when the page loads
  useEffect(() => {
    const initialEdits = {};
    classStudents.forEach(student => {
      initialEdits[student.id] = student.marks[subject] || { ct1: '', ct2: '', internal: '' };
    });
    setMarkEdits(initialEdits);
  }, [students, subject]);

  const handleMarkChange = (studentId, field, value) => {
    setMarkEdits(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
    setIsSaved(false); 
  };

  const handleSaveAll = () => {
    Object.entries(markEdits).forEach(([studentId, marks]) => {
      updateStudentMarks(studentId, subject, marks);
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000); 
  };

  // ✅ NEW: Real-time filtering logic based on Name or Roll Number
  const filteredStudents = classStudents.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-50 pb-24">
      <header className="w-full max-w-md p-6 pb-4 flex flex-col bg-white shadow-sm z-20 sticky top-0">
        <div className="w-full flex items-center justify-between mb-4">
            <button onClick={() => navigate('/')} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold transition-colors">
                <ArrowLeft size={16} className="mr-1" /> Back
            </button>
            <span className="text-xs font-bold bg-purple-50 text-purple-600 px-2 py-1 rounded-md border border-purple-100">
              {branch} - {semester}
            </span>
        </div>
        <h1 className="text-2xl font-black text-gray-800 leading-tight flex items-center gap-2">
            <FileEdit size={24} className="text-purple-600" /> Manage Marks
        </h1>
        <p className="text-sm font-bold text-gray-500 mt-1">{subject}</p>
      </header>

      <main className="flex-1 w-full max-w-md p-4">
        
        {/* ✅ NEW: The Search Bar UI */}
        {classStudents.length > 0 && (
          <div className="mb-6 relative">
            <Search size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by name or roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-purple-500 font-medium text-gray-700 shadow-sm transition-all"
            />
          </div>
        )}

        {classStudents.length === 0 ? (
          <div className="text-center w-full mt-10">
            <p className="text-gray-500 font-medium">No students found in this class.</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center w-full mt-10">
            <p className="text-gray-500 font-medium">No students match your search.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* ✅ CHANGED: Now mapping over filteredStudents instead of classStudents */}
            {filteredStudents.map(student => (
              <div key={student.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-4">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-50">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                        <User size={18} className="text-gray-400" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">{student.name}</h3>
                        <p className="text-xs font-bold text-gray-400">{student.rollNumber}</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">CT-1</label>
                        <input 
                          type="number" 
                          placeholder="--"
                          value={markEdits[student.id]?.ct1 || ''}
                          onChange={(e) => handleMarkChange(student.id, 'ct1', e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-center font-bold text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">CT-2</label>
                        <input 
                          type="number" 
                          placeholder="--"
                          value={markEdits[student.id]?.ct2 || ''}
                          onChange={(e) => handleMarkChange(student.id, 'ct2', e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-center font-bold text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Internal</label>
                        <input 
                          type="number" 
                          placeholder="--"
                          value={markEdits[student.id]?.internal || ''}
                          onChange={(e) => handleMarkChange(student.id, 'internal', e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-center font-bold text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {classStudents.length > 0 && (
        <div className="w-full max-w-md p-4 bg-white border-t border-gray-100 flex flex-col justify-center shrink-0">
          {isSaved && <p className="text-center text-green-600 font-bold text-sm mb-2 animate-pulse">Marks saved successfully!</p>}
          <button 
            onClick={handleSaveAll}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200"
          >
            <Save size={20} /> Save All Marks
          </button>
        </div>
      )}
    </div>
  );
}