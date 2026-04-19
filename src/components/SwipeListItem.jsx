import { useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { User, Check, X } from 'lucide-react';

export default function SwipeListItem({ student, onSwipe }) {
  const x = useMotionValue(0);
  const isDragging = useRef(false);
  
  const greenWaveWidth = useTransform(x, [0, 100], ["0%", "100%"]);
  const redWaveWidth = useTransform(x, [0, -100], ["0%", "100%"]);

  const handleDragEnd = (event, info) => {
    setTimeout(() => { isDragging.current = false; }, 150); 

    // ✅ FIXED MATH: Measure exact finger drag
    const offset = info.offset.x; 

    if (offset > 60) {
      onSwipe(student.id, 'Present');
    } else if (offset < -60) {
      onSwipe(student.id, 'Absent');
    } else {
      animate(x, 0, { type: "spring", stiffness: 300, damping: 20 });
    }
  };

  const handleButtonClick = (status) => {
    if (isDragging.current) return; 
    // ✅ FIXED: Fire instantly
    onSwipe(student.id, status);
  };

  return (
    <motion.div 
      layout 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="relative w-full h-24 mb-3 rounded-xl flex items-center justify-center bg-gray-100 overflow-hidden shadow-sm"
    >
      <motion.div style={{ width: greenWaveWidth }} className="absolute left-0 top-0 h-full bg-linear-to-r from-green-400 to-green-300 z-0 flex items-center pl-6">
        <Check size={32} className="text-white" />
      </motion.div>
      <motion.div style={{ width: redWaveWidth }} className="absolute right-0 top-0 h-full bg-linear-to-l from-red-400 to-red-300 z-0 flex items-center justify-end pr-6">
        <X size={32} className="text-white" />
      </motion.div>

      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragStart={() => { isDragging.current = true; }}
        onDragEnd={handleDragEnd}
        className="absolute inset-0 bg-white z-10 flex items-center p-4 cursor-grab touch-none border border-gray-100 rounded-xl overflow-hidden"
      >
        <motion.div className="absolute top-0 bottom-0 left-0 w-full bg-linear-to-r from-white via-green-200 to-white opacity-60 z-0 pointer-events-none" animate={{ x: ["-100%", "100%", "100%", "100%"] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", times: [0, 0.4, 0.5, 1] }} />
        <motion.div className="absolute top-0 bottom-0 left-0 w-full bg-linear-to-l from-white via-red-200 to-white opacity-60 z-0 pointer-events-none" animate={{ x: ["100%", "100%", "-100%", "-100%"] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 0.9, 1] }} />

        <div className="relative z-10 w-16 h-16 rounded-full bg-white border-2 border-white shadow-sm flex items-center justify-center overflow-hidden shrink-0 pointer-events-none">
          {student.image ? <img src={student.image} alt={student.name} className="w-full h-full object-cover" /> : <User size={32} className="text-gray-400" />}
        </div>

        <div className="relative z-10 ml-4 flex-1 text-left pointer-events-none">
          <h3 className="text-lg font-bold text-gray-800 leading-tight bg-white/50 backdrop-blur-sm inline-block rounded px-1 -ml-1">{student.name}</h3>
         <p className="text-sm font-semibold text-gray-600 mt-0.5 bg-white/50 backdrop-blur-sm inline-block rounded px-1 -ml-1 w-max">{student.rollNumber}</p>
        </div>

        <div className="relative z-20 flex gap-2 bg-white/60 backdrop-blur-md p-1 rounded-full shadow-sm">
            <button onClick={(e) => { e.stopPropagation(); handleButtonClick('Absent'); }} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors bg-white shadow-sm border border-gray-100">
                <X size={20} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); handleButtonClick('Present'); }} className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors bg-white shadow-sm border border-gray-100">
                <Check size={20} />
            </button>
        </div>
      </motion.div>
    </motion.div>
  );
}