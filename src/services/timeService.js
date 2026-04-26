import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// Get server time from Firestore
export const getServerTime = async (uid) => {
  try {
    const timeDoc = doc(db, 'users', uid, 'meta', 'serverTime');
    await setDoc(timeDoc, { timestamp: serverTimestamp() }, { merge: true });
    
    const snapshot = await getDoc(timeDoc);
    if (snapshot.exists()) {
      const data = snapshot.data();
      if (data.timestamp) {
        const serverTime = data.timestamp.toDate ? data.timestamp.toDate() : new Date(data.timestamp);
        return serverTime;
      }
    }
  } catch (error) {
    console.error('Error getting server time:', error);
  }
  
  // Fallback to local time if server time fails
  return new Date();
};

// Get the roadmap start date from user document
export const getRoadmapStartDate = async (uid) => {
  try {
    const userDoc = doc(db, 'users', uid);
    const snapshot = await getDoc(userDoc);
    
    if (snapshot.exists()) {
      const data = snapshot.data();
      const rawStartDate = data.roadmapStartDate || data.lastUpload;
      
      if (rawStartDate) {
        return rawStartDate.toDate ? rawStartDate.toDate() : new Date(rawStartDate);
      }
    }
  } catch (error) {
    console.error('Error getting roadmap start date:', error);
  }
  
  return null;
};

// Calculate which day we're currently on
export const calculateCurrentDay = (startDate, currentTime) => {
  const daysSinceStart = Math.floor((currentTime - startDate) / (1000 * 60 * 60 * 24));
  return Math.max(1, daysSinceStart + 1); // Day 1 on start date, Day 2 on next day, etc.
};

// Check if a specific day is in the future
export const isDayInFuture = (dayNumber, startDate, currentTime) => {
  const currentDay = calculateCurrentDay(startDate, currentTime);
  return dayNumber > currentDay;
};

// Check if a specific day is accessible (not in future)
export const isDayAccessible = (dayNumber, startDate, currentTime) => {
  return !isDayInFuture(dayNumber, startDate, currentTime);
};

// Get the date for a specific day
export const getDateForDay = (dayNumber, startDate) => {
  const date = new Date(startDate);
  date.setDate(startDate.getDate() + (dayNumber - 1));
  return date;
};

// Format date nicely
export const formatDateForDay = (date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};
