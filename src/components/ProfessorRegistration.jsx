import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, ArrowLeft, BookOpen, Plus, Trash2, CheckCircle } from 'lucide-react';

export default function ProfessorRegistration() {
  const { registerProfessor } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '', username: '', password: '', department: 'Computer Science'
  });
  
  // Dynamic list of classes they teach
  const [classes, setClasses] = useState([
    { branch: 'CSE', semester: '3rd Sem', subject: '' }
  ]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const branches = ["CSE", "MECHANICAL", "ET&T", "CIVIL", "EEE"];
  const semesters = ["1st Sem", "2nd Sem", "3rd Sem", "4th Sem", "5th Sem", "6th Sem", "7th Sem", "8th Sem"];

  const handleAddClass = () => {
    setClasses([...classes, { branch: 'CSE', semester: '3rd Sem', subject: '' }]);
  };

  const handleRemoveClass = (index) => {
    setClasses(classes.filter((_, i) => i !== index));
  };

  const handleClassChange = (index, field, value) => {
    const newClasses = [...classes];
    newClasses[index][field] = value;
    setClasses(newClasses);
  };

 // Add 'async' here
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (classes.some(c => c.subject.trim() === '')) {
      setError('Please fill in the Subject Name for all your classes.');
      return;
    }

    // Add 'await' here so it waits for Firebase to save the data!
    const result = await registerProfessor({ ...formData, assignedClasses: classes });

    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } else {
      setError(result.message);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center w-full max-w-md">
          <CheckCircle size={64} className="mx-auto mb-4 text-green-500" />
          <h2 className="text-2xl font-black text-gray-800">Registration Complete!</h2>
          <p className="text-gray-500 mt-2">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-50 pb-20">
      <header className="w-full max-w-md p-6 flex items-center justify-between bg-white shadow-sm z-20 sticky top-0">
        <button onClick={() => navigate('/login')} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold">
            <ArrowLeft size={16} className="mr-1" /> Back to Login
        </button>
      </header>

      <main className="w-full max-w-md p-4">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
              <UserPlus size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-800">Professor Signup</h2>
              <p className="text-xs font-bold text-gray-400">Create your faculty account</p>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-bold mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic Info */}
            <input type="text" placeholder="Full Name (e.g. Dr. Alan Smith)" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
            <input type="text" placeholder="Username" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
            <input type="password" placeholder="Password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
            <input type="text" placeholder="Department (e.g. Computer Science)" required value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />

            {/* Classes Section */}
            <div className="pt-4 mt-6 border-t border-gray-100">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-3">
                <BookOpen size={18} className="text-blue-500"/> Classes You Teach
              </h3>
              
              {classes.map((cls, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-3 relative">
                  {classes.length > 1 && (
                    <button type="button" onClick={() => handleRemoveClass(index)} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1.5 rounded-full hover:bg-red-200">
                      <Trash2 size={14} />
                    </button>
                  )}
                  
                  <div className="flex gap-2 mb-2">
                    <select value={cls.branch} onChange={(e) => handleClassChange(index, 'branch', e.target.value)} className="w-1/2 p-2 bg-white border border-gray-200 rounded-lg outline-none text-sm font-bold">
                      {branches.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <select value={cls.semester} onChange={(e) => handleClassChange(index, 'semester', e.target.value)} className="w-1/2 p-2 bg-white border border-gray-200 rounded-lg outline-none text-sm font-bold">
                      {semesters.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <input type="text" placeholder="Subject Name (e.g. Data Structures)" required value={cls.subject} onChange={(e) => handleClassChange(index, 'subject', e.target.value)} className="w-full p-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium text-sm" />
                </div>
              ))}

              <button type="button" onClick={handleAddClass} className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-500 font-bold rounded-xl hover:bg-gray-50 hover:text-blue-600 hover:border-blue-300 transition-colors flex items-center justify-center gap-2 text-sm mt-2">
                <Plus size={16} /> Add Another Subject
              </button>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-6 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              Create Account
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}