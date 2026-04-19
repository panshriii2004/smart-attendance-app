import { useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { User, Check, X } from 'lucide-react';

export default function SwipeCard({ student, onSwipe }) {
  const x = useMotionValue(0);
  const isDragging = useRef(false);
  
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const greenWaveWidth = useTransform(x, [0, 200], ["0%", "100%"]);
  const redWaveWidth = useTransform(x, [0, -200], ["0%", "100%"]);
  const presentOpacity = useTransform(x, [0, 100], [0, 1]);
  const absentOpacity = useTransform(x, [0, -100], [0, 1]);

  const handleDragEnd = (event, info) => {
    setTimeout(() => { isDragging.current = false; }, 150); 

    // ✅ FIXED MATH: Measure exactly how far the finger physically moved
    const offset = info.offset.x; 

    if (offset > 75) {
      // Swiped Right
      onSwipe(student.id, 'Present');
    } else if (offset < -75) {
      // Swiped Left
      onSwipe(student.id, 'Absent');
    } else {
      // Didn't swipe far enough, snap back to center safely
      animate(x, 0, { type: "spring", stiffness: 300, damping: 20 });
    }
  };

  const handleButtonClick = (status) => {
    if (isDragging.current) return; 
    // ✅ FIXED: Removed the delayed animation. Fire instantly so it doesn't get interrupted!
    onSwipe(student.id, status);
  };

  return (
    <div className="absolute w-80 h-105 flex items-center justify-center">
      <motion.div style={{ width: greenWaveWidth }} className="absolute left-0 top-0 h-full bg-linear-to-r from-green-400 to-green-300 rounded-l-2xl rounded-r-full z-0 flex items-center pl-6 overflow-hidden shadow-inner">
        <Check size={48} className="text-white opacity-80" />
      </motion.div>
      <motion.div style={{ width: redWaveWidth }} className="absolute right-0 top-0 h-full bg-linear-to-l from-red-400 to-red-300 rounded-r-2xl rounded-l-full z-0 flex items-center justify-end pr-6 overflow-hidden shadow-inner">
        <X size={48} className="text-white opacity-80" />
      </motion.div>

      <motion.div
        style={{ x, rotate }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragStart={() => { isDragging.current = true; }} 
        onDragEnd={handleDragEnd}
        className="absolute inset-0 rounded-2xl shadow-xl cursor-grab touch-none origin-bottom border border-gray-100 z-10 overflow-hidden flex flex-col bg-white"
      >
        <motion.div className="absolute top-0 bottom-0 left-0 w-full bg-linear-to-r from-white via-green-200 to-white opacity-60 z-0 pointer-events-none" animate={{ x: ["-100%", "100%", "100%", "100%"] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", times: [0, 0.4, 0.5, 1] }} />
        <motion.div className="absolute top-0 bottom-0 left-0 w-full bg-linear-to-l from-white via-red-200 to-white opacity-60 z-0 pointer-events-none" animate={{ x: ["100%", "100%", "-100%", "-100%"] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 0.9, 1] }} />

        <div className="relative z-10 flex flex-col items-center p-6 flex-1 pointer-events-none">
          <motion.div style={{ opacity: presentOpacity }} className="absolute top-6 left-6 text-green-600 bg-white/90 font-extrabold text-xl border-4 border-green-500 rounded px-2 -rotate-15">PRESENT</motion.div>
          <motion.div style={{ opacity: absentOpacity }} className="absolute top-6 right-6 text-red-600 bg-white/90 font-extrabold text-xl border-4 border-red-500 rounded px-2 rotate-15">ABSENT</motion.div>

          <div className="w-32 h-32 rounded-full bg-white mt-8 flex items-center justify-center overflow-hidden border-4 border-white shadow-md z-20 relative">
            {student.image ? <img src={student.image} alt={student.name} className="w-full h-full object-cover" /> : <User size={64} className="text-gray-400" />}
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mt-4 text-center">{student.name}</h2>
          <p className="text-gray-700 mt-2 font-bold bg-white/80 border border-gray-200 px-4 py-1 rounded-full text-sm shadow-sm text-center backdrop-blur-sm">{student.rollNumber}</p>
        </div>

        <div className="relative z-20 flex w-full border-t border-gray-100 bg-white/60 backdrop-blur-md">
          <button onClick={(e) => { e.stopPropagation(); handleButtonClick('Absent'); }} className="flex-1 py-4 text-red-500 font-bold hover:bg-red-50 transition-colors flex items-center justify-center gap-2">
            <X size={20} /> Absent
          </button>
          <div className="w-px bg-gray-200"></div>
          <button onClick={(e) => { e.stopPropagation(); handleButtonClick('Present'); }} className="flex-1 py-4 text-green-600 font-bold hover:bg-green-50 transition-colors flex items-center justify-center gap-2">
            <Check size={20} /> Present
          </button>
        </div>
      </motion.div>
    </div>
  );
}