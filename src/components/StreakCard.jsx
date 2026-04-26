import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function StreakCard() {
  const { user } = useAuth();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!user?.uid) return;

    const loadStreak = async () => {
      const userDoc = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userDoc);
      if (snapshot.exists()) {
        setStreak(snapshot.data().streak ?? 0);
      }
    };

    loadStreak();
  }, [user?.uid]);

  return (
    <div style={{ border: '1px solid #ddd', padding: '15px', margin: '10px 0' }}>
      <h3>🔥 Current Streak</h3>
      <h1>{streak} days</h1>
    </div>
  );
}