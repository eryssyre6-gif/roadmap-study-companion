import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export const updateProgress = async (uid, dayNumber = null) => {
  if (!uid) throw new Error('User ID is required to update progress');

  const userDoc = doc(db, 'users', uid);
  const snapshot = await getDoc(userDoc);
  const currentData = snapshot.exists() ? snapshot.data() : {};

  const completedDays = currentData.completedDays || [];
  const completed = completedDays.length;
  const totalRoadmapDays = currentData.roadmapDays || currentData.totalGoals || 35;
  const globalCompletion = totalRoadmapDays > 0 ? Math.min(100, Math.round((completed / totalRoadmapDays) * 100)) : 0;

  const updatedData = {
    ...currentData,
    completed,
    globalCompletion,
    updatedAt: serverTimestamp(),
  };

  await setDoc(userDoc, updatedData, { merge: true });
  return completed;
};

// Check if user has completed quiz for today or specific day
export const hasCompletedTodayQuiz = async (uid, dayNumber = null) => {
  if (!uid) return false;

  const userDoc = doc(db, 'users', uid);
  const snapshot = await getDoc(userDoc);

  if (!snapshot.exists()) return false;

  const data = snapshot.data();

  if (dayNumber) {
    // Check completion for specific day
    const completedDays = data.completedDays || [];
    return completedDays.includes(dayNumber);
  } else {
    // Check if quiz was completed today
    const lastQuizDate = data.lastQuizCompleted;
    if (!lastQuizDate) return false;

    const today = new Date();
    const quizDate = lastQuizDate.toDate ? lastQuizDate.toDate() : new Date(lastQuizDate);
    return quizDate.toDateString() === today.toDateString();
  }
};

// Mark quiz as completed for today or specific day
export const markQuizCompleted = async (uid, score = 0, totalQuestions = 0, dayNumber = null, isRandomQuiz = false) => {
  if (!uid) throw new Error('User ID is required to mark quiz completed');

  const userDoc = doc(db, 'users', uid);
  const snapshot = await getDoc(userDoc);
  const currentData = snapshot.exists() ? snapshot.data() : {};

  // Store quiz completion data
  const quizData = {
    lastQuizCompleted: serverTimestamp(),
    lastQuizScore: score,
    lastQuizTotal: totalQuestions,
  };

  if (dayNumber && !isRandomQuiz) {
    const completedDays = currentData.completedDays || [];
    if (!completedDays.includes(dayNumber)) {
      completedDays.push(dayNumber);
      quizData.completedDays = completedDays;
    }
  }

  // Add to quiz history
  quizData.quizHistory = [
    ...(currentData.quizHistory || []),
    {
      date: serverTimestamp(),
      score,
      total: totalQuestions,
      day: dayNumber,
      random: isRandomQuiz,
    }
  ].slice(-20); // Keep last 20 quiz attempts

  await setDoc(userDoc, { ...quizData }, { merge: true });

  // Update progress and streak
  const { updateStreak } = await import('./streakService');
  await updateStreak(uid);

  if (dayNumber && !isRandomQuiz) {
    await updateProgress(uid);
  }

  return true;
};