import { useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
import { ChevronRight, ArrowLeft, Users, FolderOpen } from 'lucide-react';

export default function AcademicDirectory() {
  const { students } = useContext(StudentContext);
  const { branch, semester } = useParams(); // Reads the URL parameters
  const navigate = useNavigate();

  const branches = ["CSE", "MECHANICAL", "ET&T", "CIVIL", "EEE"];
  const semesters = ["3rd Sem", "4th Sem", "5th Sem", "6th Sem", "7th Sem", "8th Sem"];

  // LEVEL 1: SHOW BRANCHES (If no branch is selected yet)
  if (!branch) {
    return (
      <div className="w-full max-w-md mx-auto mt-8 p-4">
        <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2"><FolderOpen className="text-blue-600"/> Departments</h2>
        <div className="space-y-3">
          {branches.map(b => (
            <Link key={b} to={`/directory/${b}`} className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-colors group">
              <span className="font-bold text-gray-700">{b} Department</span>
              <ChevronRight className="text-gray-300 group-hover:text-blue-500" />
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // LEVEL 2: SHOW SEMESTERS (If branch is selected, but no semester)
  if (branch && !semester) {
    return (
      <div className="w-full max-w-md mx-auto mt-8 p-4">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 mb-6 font-semibold hover:text-blue-600">
          <ArrowLeft size={18} className="mr-1"/> Back to Departments
        </button>
       <h2 className="text-2xl font-black text-blue-600 mb-6">{branch}</h2>
        <div className="grid grid-cols-2 gap-3">
          {semesters.map(s => (
            <Link key={s} to={`/directory/${branch}/${s}`} className="flex flex-col items-center justify-center p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-colors hover:shadow-md">
              <span className="font-black text-xl text-gray-800">{s.split(' ')[0]}</span>
              <span className="text-xs font-bold text-gray-400 uppercase mt-1">Semester</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // LEVEL 3: SHOW STUDENTS (If both branch and semester are selected)
  const filteredStudents = students.filter(s => s.branch === branch && s.semester === semester);

  return (
    <div className="w-full max-w-md mx-auto mt-8 p-4">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 mb-6 font-semibold hover:text-blue-600">
        <ArrowLeft size={18} className="mr-1"/> Back to Semesters
      </button>
      
      <div className="mb-6">
        <h2 className="text-2xl font-black text-gray-800">{branch}</h2>
        <p className="text-gray-500 font-semibold">{semester} Students</p>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="text-center p-10 bg-white rounded-2xl border border-dashed border-gray-300">
          <Users size={48} className="mx-auto text-gray-300 mb-4"/>
          <p className="text-gray-500 font-medium">No students registered in this batch yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStudents.map(student => (
            <div key={student.id} className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-full bg-gray-100 overflow-hidden shrink-0 border-2 border-white shadow-sm">
                {student.image ? <img src={student.image} className="w-full h-full object-cover"/> : <User className="w-full h-full p-2 text-gray-400"/>}
              </div>
              <div className="ml-4 flex-1">
                <h3 className="font-bold text-gray-800">{student.name}</h3>
                <p className="text-xs font-bold text-blue-600 bg-blue-50 inline-block px-2 py-0.5 rounded mt-1">{student.rollNumber}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}