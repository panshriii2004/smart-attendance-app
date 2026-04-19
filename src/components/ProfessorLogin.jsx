import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap, Lock, User } from 'lucide-react';

export default function ProfessorLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, loginError } = useContext(AuthContext);
  const navigate = useNavigate();

 // Add 'async' here
  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Add 'await' here so it waits for Firebase to check the password!
    const success = await login(username, password); 
    
    if (success) {
      navigate('/'); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
            <GraduationCap size={36} />
          </div>
          <h1 className="text-2xl font-black text-gray-800">Professor Portal</h1>
          <p className="text-gray-500 font-medium mt-1">Sign in to manage your classes</p>
        </div>

        {loginError && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-bold text-center mb-6 border border-red-100">
            {loginError}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Username (e.g., dr.smith)" 
              required 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" 
            />
          </div>
          
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="password" 
              placeholder="Password (password123)" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" 
            />
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98]">
            Secure Login
          </button>

          {/* --- NEW: Link to Registration --- */}
          <p className="text-center text-sm font-medium text-gray-500 mt-6">
            New faculty member?{' '}
            <button type="button" onClick={() => navigate('/register-professor')} className="text-blue-600 font-bold hover:underline">
              Register here
            </button>
          </p>
        </form>

        <div className="mt-8 text-center bg-gray-50 p-4 rounded-xl border border-gray-100">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Test Credentials</p>
          <p className="text-sm font-medium text-gray-700">User: <span className="font-bold text-blue-600">dr.smith</span> | Pass: <span className="font-bold">password123</span></p>
        </div>
      </div>
    </div>
  );
}