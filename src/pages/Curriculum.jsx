import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { generateMotivationalQuote } from '../services/aiService';
import { getServerTime, getRoadmapStartDate, formatDateForDay, getDateForDay } from '../services/timeService';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/Curriculum.css';

const defaultCourseData = {
  globalCompletion: 0,
  currentWeek: 'Week 1: Foundations',
  moduleCards: [
    {
      title: 'Principles of Chart Design',
      duration: '24 mins',
      level: 'Intermediate',
      status: 'locked',
    },
    {
      title: 'Tableau for Beginners',
      duration: '45 mins',
      level: 'Practical Lab',
      status: 'locked',
    },
    {
      title: 'Advanced Storytelling with Data',
      duration: '1 hr 15 mins',
      level: 'Deep Dive',
      status: 'locked',
    },
  ],
  quickTip: 'Clear communication is 50% of a Data Analyst\'s job. Practice explaining your charts to non-technical peers.',
  nextMilestone: 'Roadmap checkpoint',
  milestoneDays: 5,
};

export default function Curriculum() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courseData, setCourseData] = useState(defaultCourseData);
  const [dailyTip, setDailyTip] = useState(defaultCourseData.quickTip);
  const [roadmapDays, setRoadmapDays] = useState([]);

  useEffect(() => {
    if (!user?.uid) return;

    const loadUserData = async () => {
      let currentWeek = 'Week 1: Foundations';
      let globalCompletion = 0;
      let nextMilestone = defaultCourseData.nextMilestone;
      let milestoneDays = defaultCourseData.milestoneDays;
      let roadmapDaysWithDates = [];
      let curriculumData = {};

      try {
        const serverTime = await getServerTime(user.uid);
        const userDoc = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userDoc);

        if (!snapshot.exists()) {
          throw new Error('No user document found');
        }

        const data = snapshot.data();
        curriculumData = data.curriculum || {};
        let startDate = await getRoadmapStartDate(user.uid);
        if (!startDate && data.lastUpload) {
          startDate = data.lastUpload.toDate ? data.lastUpload.toDate() : new Date(data.lastUpload);
        }

        if (startDate) {
          const daysSinceStart = Math.floor((serverTime - startDate) / (1000 * 60 * 60 * 24));
          const weekTitles = [
            'Week 1: Foundations',
            'Week 2: SQL Mastery',
            'Week 3: Data Visualization',
            'Week 4: Advanced Analytics'
          ];

          const completed = data.completed || 0;
          const totalTasks = data.roadmapDays || 35;

          if (serverTime < startDate) {
            currentWeek = 'Roadmap begins soon';
            globalCompletion = 0;
          } else {
            const weekNumber = Math.min(4, Math.max(1, Math.floor(daysSinceStart / 7) + 1));
            currentWeek = weekTitles[weekNumber - 1] || 'Week 1: Foundations';
            globalCompletion = Math.min(100, Math.round((completed / totalTasks) * 100));
          }

          const roadmapRef = collection(doc(db, 'users', user.uid), 'roadmap');
          const roadmapSnap = await getDocs(roadmapRef);
          const roadmapData = roadmapSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => a.day - b.day);

          // Calculate current week (1-based)
          const currentWeekNum = Math.max(1, Math.floor(daysSinceStart / 7) + 1);

          // Show days for current week: days (week-1)*7 + 1 to week*7
          const weekStartDay = (currentWeekNum - 1) * 7 + 1;
          const weekEndDay = currentWeekNum * 7;
          const roadmapByDay = new Map(roadmapData.map((day) => [day.day, day]));

          const paddedDays = [];
          for (let i = 0; i < 7; i++) {
            const dayNum = weekStartDay + i;
            const storedDay = roadmapByDay.get(dayNum);
            const dayDate = getDateForDay(dayNum, startDate);

            if (storedDay) {
              paddedDays.push({
                ...storedDay,
                day: dayNum,
                date: dayDate,
                formattedDate: formatDateForDay(dayDate),
                title: storedDay.title || storedDay.topic || `Day ${dayNum}`,
                summary: storedDay.summary || storedDay.goal || storedDay.content || 'Learning content for this day.',
                goal: storedDay.goal || '',
                expectedOutcome: storedDay.expectedOutcome || '',
                project: storedDay.project || ''
              });
            } else {
              paddedDays.push({
                id: `day-${dayNum}`,
                day: dayNum,
                title: `Day ${dayNum}`,
                summary: 'Content will appear once the roadmap is loaded.',
                goal: '',
                expectedOutcome: '',
                project: '',
                description: '',
                date: dayDate,
                formattedDate: formatDateForDay(dayDate)
              });
            }
          }

          roadmapDaysWithDates = paddedDays;
          setRoadmapDays(paddedDays);

          nextMilestone = data.roadmapName || 'Roadmap checkpoint';
          milestoneDays = Math.max(0, (data.roadmapDays || 35) - (data.completed || 0));
        }

        if (roadmapDaysWithDates.length === 0) {
          const fallbackDate = startDate || new Date();
          roadmapDaysWithDates = Array.from({ length: 7 }, (_, index) => {
            const dayDate = getDateForDay(index + 1, fallbackDate);
            return {
              id: `day-${index + 1}`,
              day: index + 1,
              title: `Learning Module ${index + 1}`,
              summary: 'Content will appear once the roadmap is loaded.',
              goal: '',
              expectedOutcome: '',
              project: '',
              description: '',
              date: dayDate,
              formattedDate: formatDateForDay(dayDate)
            };
          });
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }

      setCourseData({
        ...defaultCourseData,
        ...curriculumData,
        globalCompletion,
        currentWeek,
        nextMilestone,
        milestoneDays
      });

      setRoadmapDays(roadmapDaysWithDates);

      try {
        const quote = await generateMotivationalQuote();
        setDailyTip(quote);
      } catch (error) {
        console.error('Failed to load daily tip:', error);
        setDailyTip(defaultCourseData.quickTip);
      }
    };

    loadUserData();
  }, [user?.uid]);

  const progressWidth = `${Math.min(100, Math.max(0, courseData.globalCompletion))}%`;

  return (
    <div className="curriculum-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="curriculum-main">
        <section className="curriculum-hero">
          <div>
            <p className="hero-subtitle">Your journey progress</p>
            <h1 className="hero-title">Accelerate your data career with consistent momentum</h1>
          </div>
        </section>

        <section className="completion-card">
          <div className="completion-header">
            <span>Global Completion</span>
            <strong>{courseData.globalCompletion}%</strong>
          </div>
          <div className="completion-bar">
            <div className="completion-fill" style={{ width: progressWidth }} />
          </div>
          <div className="week-pill-container">
            {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((week) => (
              <span key={week} className={`week-pill ${courseData.currentWeek.startsWith(week) ? 'active' : ''}`}>
                {week}
              </span>
            ))}
          </div>
        </section>

        <section className="module-status-card">
          <div className="module-card-head">
            <div>
              <span className="section-label">Your Roadmap</span>
              <h2 className="section-heading">First 7 Days</h2>
            </div>
            <div className="action-row">
              <button className="btn-secondary" onClick={() => navigate('/task')}>
                Start Learning
              </button>
              <button className="btn-outline" onClick={() => navigate('/quiz?random=true')}>
                Random Quiz
              </button>
            </div>
          </div>

          <div className="roadmap-days-grid">
            {roadmapDays.map((day) => (
              <div key={day.id} className="roadmap-day-card">
                <div className="day-header-content">
                  <div className="day-number-badge">Day {day.day}</div>
                  <span className="day-date-badge">{day.formattedDate}</span>
                </div>
                
                <h3 className="day-title">{day.title}</h3>
                
                {day.goal && (
                  <div className="day-detail">
                    <span className="detail-label">Goal:</span>
                    <p className="detail-text">{day.goal}</p>
                  </div>
                )}
                
                {day.expectedOutcome && (
                  <div className="day-detail">
                    <span className="detail-label">Expected Outcome:</span>
                    <p className="detail-text">{day.expectedOutcome}</p>
                  </div>
                )}

                {day.project && (
                  <div className="day-detail">
                    <span className="detail-label">Project:</span>
                    <p className="detail-text">{day.project}</p>
                  </div>
                )}

                <div className="day-summary">
                  <p>{day.summary}</p>
                </div>

                <div className="day-actions">
                  <button
                    className="btn-primary btn-small"
                    onClick={() => navigate('/task', { state: { selectedDay: day } })}
                  >
                    Take Task
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="quick-insights-card">
          <div>
            <div className="tip-chip">Daily Tip</div>
            <p>{dailyTip}</p>
          </div>
        </section>

      </main>
      <BottomNav />
    </div>
  );
}
