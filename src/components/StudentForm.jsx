import { useState, useContext, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentContext } from '../context/StudentContext';
import { User, Upload, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function StudentForm() {
  const { addStudent } = useContext(StudentContext);
  const { expiry } = useParams(); // Reads the timestamp from the URL
  const navigate = useNavigate();
  
  const [success, setSuccess] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  
  const [formData, setFormData] = useState({
    name: '', rollNumber: '', branch: 'CSE', semester: '3rd Sem', image: null
  });

  const branches = ["CSE", "MECHANICAL", "ET&T", "CIVIL", "EEE"];
  const semesters = ["3rd Sem", "4th Sem", "5th Sem", "6th Sem", "7th Sem", "8th Sem"];

  // --- NEW: Expiry Check Logic ---
  useEffect(() => {
    // If there is no expiry in the URL, someone is trying to access it without a generated link!
    if (!expiry) {
        setIsExpired(true);
        return;
    }

    const checkExpiry = () => {
      const now = Date.now();
      const expiryTime = parseInt(expiry, 10);
      
      if (now > expiryTime) {
        setIsExpired(true);
        setTimeLeft('Link Expired');
      } else {
        setIsExpired(false);
        // Calculate minutes remaining
        const diffMinutes = Math.ceil((expiryTime - now) / 60000);
        setTimeLeft(`${diffMinutes} mins remaining`);
      }
    };

    checkExpiry(); // Run immediately
    const timer = setInterval(checkExpiry, 60000); // Check every minute

    return () => clearInterval(timer);
  }, [expiry]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData({ ...formData, image: imageUrl });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isExpired) return; // Double check before submitting
    
    addStudent(formData);
    setSuccess(true);
    
    setTimeout(() => {
      setSuccess(false);
      setFormData({ name: '', rollNumber: '', branch: 'CSE', semester: '3rd Sem', image: null });
    }, 2000);
  };

  // --- NEW: Expired State UI ---
  if (isExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-red-100 text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} strokeWidth={2} />
            </div>
            <h2 className="text-2xl font-black text-gray-800 mb-2">Link Expired</h2>
            <p className="text-gray-500 font-medium mb-6">This registration link is no longer active. Please request a new link from your professor.</p>
            <button onClick={() => navigate('/login')} className="text-sm font-bold text-gray-400 hover:text-gray-600">
                Go to Login
            </button>
        </div>
      </div>
    );
  }

  // --- NORMAL FORM UI ---
  return (
    <div className="min-h-screen bg-gray-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mt-4 relative overflow-hidden">
        
        {/* Expiry Banner */}
        <div className="absolute top-0 left-0 w-full bg-amber-50 py-1.5 flex justify-center items-center gap-1.5 border-b border-amber-100">
           <Clock size={12} className="text-amber-600"/>
           <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">{timeLeft}</span>
        </div>

        <div className="mt-6 mb-8 text-center">
            <h2 className="text-2xl font-black text-gray-800">Student Registration</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">Official College Directory</p>
        </div>
        
        {/* ... Rest of your existing form (success check, image upload, inputs, submit button) ... */}
        {success ? (
          <div className="flex flex-col items-center justify-center py-10 text-green-600">
            <CheckCircle size={64} className="mb-4" />
            <h3 className="text-xl font-bold">Successfully Registered!</h3>
            <p className="text-gray-500 text-sm mt-2 font-medium">Added to {formData.branch} - {formData.semester}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
             {/* Profile Photo Upload */}
            <div className="flex flex-col items-center mb-6">
              <label className="relative cursor-pointer group">
                <div className="w-24 h-24 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden group-hover:border-blue-500 transition-colors">
                  {formData.image ? (
                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-gray-400" />
                  )}
                </div>
                <div className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white shadow-md">
                  <Upload size={14} />
                </div>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            </div>

            <input type="text" placeholder="Full Name" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
            
            <input type="text" placeholder="Roll Number (e.g. CS-101)" required value={formData.rollNumber} onChange={(e) => setFormData({...formData, rollNumber: e.target.value})} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" />

            <div className="flex gap-3">
              <select value={formData.branch} onChange={(e) => setFormData({...formData, branch: e.target.value})} className="w-1/2 p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none font-medium text-gray-700">
                {branches.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select value={formData.semester} onChange={(e) => setFormData({...formData, semester: e.target.value})} className="w-1/2 p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none font-medium text-gray-700">
                {semesters.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-4 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              Submit Registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
}