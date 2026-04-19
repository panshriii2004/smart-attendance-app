import { createContext, useState, useEffect } from 'react';
import { collection, addDoc, updateDoc, doc, collectionGroup, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase'; 

export const StudentContext = createContext();

export const StudentProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [globalAttendance, setGlobalAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- 1. REAL-TIME DATA LISTENERS ---
  useEffect(() => {
    const unsubscribeStudents = onSnapshot(collectionGroup(db, "studentList"), (snapshot) => {
      const studentList = snapshot.docs.map(doc => ({
        id: doc.id, 
        ...doc.data()
      }));
      setStudents(studentList);
    }, (error) => {
      console.error("Live Students Error:", error);
    });

    const unsubscribeAttendance = onSnapshot(collectionGroup(db, "dailyRecords"), (snapshot) => {
      const attendanceList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // ✅ FIXED: Forcefully sort the lectures chronologically so they NEVER swap positions!
      attendanceList.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      
      setGlobalAttendance(attendanceList);
      setLoading(false); 
    }, (error) => {
      console.error("Live Attendance Error:", error);
      setLoading(false);
    });

    return () => {
      unsubscribeStudents();
      unsubscribeAttendance();
    };
  }, []);

  // --- 2. ADD STUDENT ---
  const addStudent = async (newStudent) => {
    try {
      const studentData = { ...newStudent, marks: {} };
      const deptRef = doc(db, "departments", studentData.branch);
      const semRef = doc(deptRef, "semesters", studentData.semester);
      const studentListRef = collection(semRef, "studentList");

      await addDoc(studentListRef, studentData);
      alert("✅ SUCCESS! Check your Firebase Console now!");
    } catch (error) {
      console.error("FIREBASE ERROR:", error);
      alert("❌ FIREBASE ERROR: " + error.message); 
    }
  };

  // --- 3. SAVE ATTENDANCE ---
  const saveDailyAttendance = async (professorName, date, branch, semester, subject, records) => {
    try {
      const formattedRecords = {};
      records.forEach(record => {
        const student = students.find(s => s.id === record.studentId);
        if (student && student.rollNumber) {
          formattedRecords[student.rollNumber] = record.status;
        }
      });

      const newSession = {
        date, 
        branch, 
        semester,
        subject, 
        professorName, 
        records: formattedRecords,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now() // ✅ NEW: Stamp the exact millisecond this was saved
      };

      const profRef = doc(db, "attendance", professorName);
      const semRef = doc(profRef, "semesters", semester);
      const dailyRecordsRef = collection(semRef, "dailyRecords");
      
      await addDoc(dailyRecordsRef, newSession);
      alert("✅ Attendance Saved!");

    } catch (error) {
      console.error("Error saving attendance:", error);
      alert("❌ Error saving attendance: " + error.message);
    }
  };

  // --- 4. UPDATE MARKS ---
  const updateStudentMarks = async (studentId, subject, newMarks) => {
    try {
      const studentToUpdate = students.find(s => s.id === studentId);
      if (!studentToUpdate) {
          alert("❌ Error: Could not find student in local state!");
          return;
      }

      const currentSubjectMarks = studentToUpdate.marks[subject] || { ct1: '', ct2: '', internal: '' };
      const updatedMarks = {
        ...studentToUpdate.marks,
        [subject]: { ...currentSubjectMarks, ...newMarks }
      };

      const studentRef = doc(
        db, 
        "departments", studentToUpdate.branch, 
        "semesters", studentToUpdate.semester, 
        "studentList", studentId
      );
      
      await updateDoc(studentRef, { marks: updatedMarks });
      
    } catch (error) {
      console.error("Error updating marks:", error);
      alert("❌ FIREBASE ERROR: " + error.message);
    }
  };

  return (
    <StudentContext.Provider value={{ students, addStudent, globalAttendance, saveDailyAttendance, updateStudentMarks, loading }}>
      {!loading && children} 
    </StudentContext.Provider>
  );
};