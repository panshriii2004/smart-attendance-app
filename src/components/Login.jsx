import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Lock, GraduationCap, ArrowRight, UserCircle, User } from 'lucide-react'; // ✅ Swapped Mail for User

export default function Login() {
  // ✅ CHANGED: State is now 'username' instead of 'email'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleProfessorLogin = async (e) => {
    e.preventDefault();
    setError('');

    // ✅ CHANGED: Validation checks for username
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    try {
      // ✅ CHANGED: Passes username to your AuthContext
      await login(username, password);
      navigate('/'); 
    } catch (err) {
      setError('Invalid username or password. Please try again.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-screen bg-gray-50 p-4">
      
      {/* App Logo/Header */}
      <div className="text-center mb-8 mt-4">
        <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200 rotate-3">
            <GraduationCap size={36} className="-rotate-3" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Smart<span className="text-blue-600">Attendance</span></h1>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mt-1">University Portal</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-sm w-full relative overflow-hidden">
        
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <UserCircle size={24} className="text-blue-500" /> Professor Login
        </h2>

        <form onSubmit={handleProfessorLogin} className="space-y-4 mb-6">
          
          {/* ✅ CHANGED: Email Input is now Username Input */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Username</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="e.g. dr_smith"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700 transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white font-bold py-4 rounded-xl hover:bg-slate-900 transition-all shadow-md mt-2"
          >
            Sign In <ArrowRight size={18} />
          </button>

        </form>

        <p className="text-center text-sm font-medium text-gray-500 border-b border-gray-100 pb-6 mb-6">
          Don't have an account? <Link to="/register-professor" className="text-blue-600 font-bold hover:underline">Register here</Link>
        </p>

        {/* --- STUDENT PORTAL ACCESS --- */}
        <div className="text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Are you a student?</p>
            <button 
                onClick={() => navigate('/student-portal')}
                className="w-full flex items-center justify-center gap-2 bg-blue-50 text-blue-600 font-bold py-3.5 rounded-xl hover:bg-blue-100 transition-all border border-blue-100"
            >
                Access Student Portal
            </button>
        </div>

      </div>
    </div>
  );
}