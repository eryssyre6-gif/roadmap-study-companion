import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function ProgressBar() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(0);
  const total = 35;

  useEffect(() => {
    if (!user?.uid) return;

    const loadProgress = async () => {
      const userDoc = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userDoc);
      if (snapshot.exists()) {
        setCompleted(snapshot.data().completed ?? 0);
      }
    };

    loadProgress();
  }, [user?.uid]);

  const percent = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div>
      <h3>Progress</h3>
      <div style={{ background: '#eee', height: '20px', borderRadius: '10px' }}>
        <div
          style={{
            width: `${percent}%`,
            height: '100%',
            background: '#4caf50',
            borderRadius: '10px'
          }}
        />
      </div>
      <p>{Math.round(percent)}%</p>
    </div>
  );
}