import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/Task.css';

export default function History() {
  const { user } = useAuth();
  const [history, setHistory] = useState({
    streak: 0,
    completed: 0,
    lastCompleted: 'N/A',
  });

  useEffect(() => {
    if (!user?.uid) return;

    const loadHistory = async () => {
      const userDoc = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userDoc);
      if (snapshot.exists()) {
        const data = snapshot.data();
        setHistory({
          streak: data.streak || 0,
          completed: data.completed || 0,
          lastCompleted: data.lastCompleted || 'N/A',
        });
      }
    };

    loadHistory();
  }, [user?.uid]);

  return (
    <div className="task-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="task-main">
        <section className="task-card">
          <div className="task-header">
            <div>
              <span className="task-status">Progress History</span>
              <h1>Your learning streak and completion history</h1>
            </div>
          </div>

          <div className="task-body">
            <p>Track your momentum and understand how consistency is building your future.</p>
          </div>

          <div className="task-footer">
            <div>
              <h3>Current Streak</h3>
              <p>{history.streak} days</p>
            </div>
            <div>
              <h3>Completed Lessons</h3>
              <p>{history.completed}</p>
            </div>
            <div>
              <h3>Last Completed</h3>
              <p>{history.lastCompleted}</p>
            </div>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}