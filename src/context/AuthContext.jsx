import { createContext, useState, useEffect } from 'react';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from '../firebase';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Check if someone is already logged in when the app loads
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('smart_attendance_active_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [loginError, setLoginError] = useState('');

  // Keep the active user saved so they don't get logged out on refresh
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('smart_attendance_active_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('smart_attendance_active_user');
    }
  }, [currentUser]);

  // --- 1. FIREBASE CLOUD LOGIN ---
  const login = async (username, password) => {
    try {
      // Ask Firebase: "Find a professor with this exact username AND password"
      const q = query(
        collection(db, "professors"), 
        where("username", "==", username), 
        where("password", "==", password)
      );
      
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // We found a match! Log them in.
        const userData = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
        setCurrentUser(userData);
        setLoginError('');
        return true;
      } else {
        setLoginError('Invalid username or password');
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Failed to connect to database");
      return false;
    }
  };

  const logout = () => setCurrentUser(null);

  // --- 2. FIREBASE CLOUD REGISTRATION ---
  const registerProfessor = async (newProf) => {
    try {
      // First, ask Firebase if this username is already taken
      const q = query(collection(db, "professors"), where("username", "==", newProf.username));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        return { success: false, message: 'Username already taken!' };
      }

      // If it's free, save them to the Cloud!
      const professorData = {
        ...newProf,
        role: 'Professor'
      };

      await addDoc(collection(db, "professors"), professorData);
      return { success: true };
      
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, message: 'Failed to connect to database' };
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loginError, registerProfessor }}>
      {children}
    </AuthContext.Provider>
  );
};