import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export const updateStreak = async (uid) => {
  if (!uid) throw new Error('User ID is required to update streak');

  const userDoc = doc(db, 'users', uid);
  const snapshot = await getDoc(userDoc);
  const currentData = snapshot.exists() ? snapshot.data() : {};

  const today = new Date();
  const todayString = today.toDateString();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = yesterday.toDateString();

  let streak = currentData.streak ?? 0;

  if (currentData.lastCompleted === todayString) {
    // Already completed today, keep streak unchanged
  } else if (currentData.lastCompleted === yesterdayString) {
    // Continued streak from yesterday
    streak += 1;
  } else {
    // Broken streak or first completion
    streak = 1;
  }

  const updatedData = {
    ...currentData,
    streak,
    lastCompleted: todayString,
    updatedAt: serverTimestamp(),
  };

  await setDoc(userDoc, updatedData, { merge: true });
  return streak;
};