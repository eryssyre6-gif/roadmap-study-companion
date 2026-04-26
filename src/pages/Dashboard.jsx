import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { getServerTime, getRoadmapStartDate } from '../services/timeService';
import { generateMotivationalQuote } from '../services/aiService';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    streak: 0,
    weeklyProgress: 0,
    weeklyCompleted: 0,
    globalCompletion: 0,
    completed: 0,
    totalGoals: 7,
  });
  const [motivationalQuote, setMotivationalQuote] = useState("The best way to predict the future is to create it.");

  useEffect(() => {
    if (!user?.uid) return;

    const loadUserData = async () => {
      const userDoc = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userDoc);

      if (snapshot.exists()) {
        const data = snapshot.data();
        const serverTime = await getServerTime(user.uid);
        const startDate = await getRoadmapStartDate(user.uid);

        let weeklyProgress = 0;
        let weeklyCompleted = 0;

        if (startDate) {
          const daysSinceStart = Math.floor((serverTime - startDate) / (1000 * 60 * 60 * 24));
          const currentWeekNum = Math.max(1, Math.floor(daysSinceStart / 7) + 1);
          const weekStartDay = (currentWeekNum - 1) * 7 + 1;
          const weekEndDay = currentWeekNum * 7;

          const completedDays = data.completedDays || [];
          weeklyCompleted = completedDays.filter((d) => d >= weekStartDay && d <= weekEndDay).length;
          weeklyProgress = Math.min(100, Math.round((weeklyCompleted / 7) * 100));
        }

        const totalRoadmapDays = data.roadmapDays || 35;
        const globalCompletion = totalRoadmapDays > 0 ? Math.min(100, Math.round(((data.completedDays || []).length / totalRoadmapDays) * 100)) : 0;

        setUserData({
          ...data,
          weeklyProgress,
          weeklyCompleted,
          globalCompletion,
          completed: (data.completedDays || []).length,
          totalGoals: 7,
          streak: data.streak || 0,
        });
      } else {
        const defaultData = {
          streak: 0,
          weeklyProgress: 0,
          weeklyStats: [false, false, false, false, false, false, false],
          completed: 0,
          totalGoals: 7,
          weeklyCompleted: 0,
          lastWeekReset: Math.floor(new Date().getTime() / (7 * 24 * 60 * 60 * 1000)),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userDoc, defaultData);
        setUserData(defaultData);
      }
    };

    const loadMotivationalQuote = async () => {
      try {
        const quote = await generateMotivationalQuote();
        setMotivationalQuote(quote);
      } catch (error) {
        console.error('Failed to load motivational quote:', error);
        // Keep default quote
      }
    };

    loadUserData();
    loadMotivationalQuote();

    // Set up interval to refresh quote every 30 minutes
    const quoteInterval = setInterval(() => {
      loadMotivationalQuote();
    }, 30 * 60 * 1000); // 30 minutes

    // Cleanup interval on unmount
    return () => {
      clearInterval(quoteInterval);
    };
  }, [user?.uid]);

  const userName = user?.name?.split(' ')[0] || 'Analyst';

  const handleContinueLearning = () => {
    navigate('/task');
  };

  const handleViewRoadmap = () => {
    navigate('/projects');
  };

  const dayLabels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

  // Build weekly stats based on completed roadmap days in current week
  const buildWeeklyStats = async () => {
    if (!user?.uid) return [false, false, false, false, false, false, false];

    try {
      const serverTime = await getServerTime(user.uid);
      const startDate = await getRoadmapStartDate(user.uid);
      const userDoc = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userDoc);

      if (!snapshot.exists() || !startDate) return [false, false, false, false, false, false, false];

      const data = snapshot.data();
      const daysSinceStart = Math.floor((serverTime - startDate) / (1000 * 60 * 60 * 24));
      const currentWeekNum = Math.max(1, Math.floor(daysSinceStart / 7) + 1);
      const weekStartDay = (currentWeekNum - 1) * 7 + 1;
      const weekEndDay = currentWeekNum * 7;

      const completedDays = data.completedDays || [];
      const weeklyStats = [];

      for (let i = 0; i < 7; i++) {
        const roadmapDay = weekStartDay + i;
        weeklyStats.push(completedDays.includes(roadmapDay));
      }

      return weeklyStats;
    } catch (error) {
      console.error('Error building weekly stats:', error);
      return [false, false, false, false, false, false, false];
    }
  };

  const [weeklyStats, setWeeklyStats] = useState([false, false, false, false, false, false, false]);

  useEffect(() => {
    buildWeeklyStats().then(setWeeklyStats);
  }, [userData.completed, user?.uid]);

  return (
    <div className="dashboard-container page-with-bottom-nav">
      <DashboardHeader userName={userName} />

      <main className="dashboard-main">
        {/* Welcome Section */}
        <section className="welcome-section">
          <h1 className="welcome-title">Welcome back, {userName}!</h1>
          <p className="welcome-description">
            Your progress today is your success tomorrow. You've completed {userData.weeklyCompleted} of
            {userData.totalGoals} learning goals this week. Let's keep the momentum going!
          </p>

          <div className="action-buttons">
            <button className="btn btn-primary" onClick={handleContinueLearning}>
              Continue Learning
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L16 9M16 9L9 16M16 9H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="btn btn-secondary" onClick={handleViewRoadmap}>
              View Roadmap
            </button>
          </div>
        </section>

        {/* Quick Links Section */}
        <section className="quick-links">
          <button className="quick-link-card" type="button" onClick={() => navigate('/curriculum')}>
            <div className="card-icon curriculum-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect x="6" y="6" width="20" height="20" rx="2" fill="#16A085" opacity="0.2" />
                <path d="M10 14H22M10 18H22M10 22H16" stroke="#16A085" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="card-content">
              <h3>View Curriculum</h3>
              <p>Deep dive into SQL, Python, and Data Visualization modules designed for mastery.</p>
            </div>
            <div className="card-arrow">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 10H13M13 10L10 7M13 10L10 13" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </button>

          <button className="quick-link-card" type="button" onClick={() => navigate('/projects')}>
            <div className="card-icon projects-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <circle cx="10" cy="12" r="3" fill="#A78BFA" opacity="0.2" />
                <circle cx="22" cy="12" r="3" fill="#A78BFA" opacity="0.2" />
                <circle cx="16" cy="22" r="3" fill="#A78BFA" opacity="0.2" />
                <line x1="10" y1="12" x2="16" y2="22" stroke="#A78BFA" strokeWidth="1.5" />
                <line x1="22" y1="12" x2="16" y2="22" stroke="#A78BFA" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="card-content">
              <h3>Browse Projects</h3>
              <p>Apply your skills to real-world datasets and build a portfolio that stands out.</p>
            </div>
            <div className="card-arrow">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 10H13M13 10L10 7M13 10L10 13" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </button>
        </section>

        {/* Daily Activity Section */}
        <section className="daily-activity">
          <h2 className="section-title">Daily Activity</h2>

          {/* Streak Card */}
          <div className="streak-display">
            <div className="flame-icon">🔥</div>
            <div className="streak-info">
              <h3>{userData.streak}</h3>
              <p>Day Streak</p>
            </div>
          </div>

          {/* Weekly Goal */}
          <div className="weekly-goal">
            <div className="goal-header">
              <span className="goal-label">Weekly Goal</span>
              <span className="goal-percentage">{userData.weeklyProgress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${userData.weeklyProgress}%` }} />
            </div>

            {/* Week Days */}
            <div className="week-days">
              {dayLabels.map((day, index) => (
                <div
                  key={index}
                  className={`day-indicator ${weeklyStats[index] ? 'completed' : ''}`}
                  title={`${day} ${weeklyStats[index] ? '- Completed' : '- Not completed'}`}
                >
                  {day}
                </div>
              ))}
            </div>
          </div>

          {/* Quote Card */}
          <div className="quote-card">
            <blockquote>
              <p>"{motivationalQuote}"</p>
              <footer>You've Got This {userData.username}!</footer>
            </blockquote>
          </div>
        </section>
      </main>

      <BottomNav />

      {/* Footer */}
      <footer className="dashboard-footer">
        <p>© 2026 Data Analyst Journey. Consistency builds your future.</p>
        <div className="footer-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#help">Help Center</a>
        </div>
      </footer>
    </div>
  );
}