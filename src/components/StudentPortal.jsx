import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
import { User, Hash, ArrowLeft, Search, GraduationCap } from 'lucide-react';

export default function StudentPortal() {
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [error, setError] = useState('');
  
  const { students } = useContext(StudentContext);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !rollNumber.trim()) {
      setError('Please enter both your Name and Roll Number.');
      return;
    }

    // Search the database for an exact match (ignoring upper/lower case differences)
    const foundStudent = students.find(s => 
      s.name.toLowerCase().trim() === name.toLowerCase().trim() && 
      s.rollNumber.toLowerCase().trim() === rollNumber.toLowerCase().trim()
    );

    if (foundStudent) {
      // ✅ Match found! Send them to the beautiful profile page we already built
      navigate(`/student/${foundStudent.id}`);
    } else {
      // ❌ No match found
      setError("We couldn't find a student with those details. Please check your spelling.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-screen bg-gray-50 p-4">
      
      {/* Back Button */}
      <div className="w-full max-w-sm mb-6">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-blue-600 flex items-center text-sm font-bold transition-colors">
            <ArrowLeft size={16} className="mr-1" /> Back to Home
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-sm w-full">
        
        {/* Header Icon */}
        <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <GraduationCap size={40} />
        </div>
        
        <h1 className="text-2xl font-black text-gray-800 mb-2 text-center">Student Portal</h1>
        <p className="text-gray-500 text-sm mb-8 text-center font-medium">Enter your details below to view your attendance and academic performance.</p>

        <form onSubmit={handleSearch} className="space-y-4">
          
          {/* Name Input */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700 transition-all"
              />
            </div>
          </div>

          {/* Roll Number Input */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Roll Number</label>
            <div className="relative">
              <Hash size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="e.g. CS-2026-01"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700 transition-all uppercase"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 mt-2"
          >
            <Search size={18} /> Find My Profile
          </button>

        </form>
      </div>
    </div>
  );
}