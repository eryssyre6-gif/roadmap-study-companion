import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { hasCompletedTodayQuiz } from '../services/progressService';
import { getServerTime, getRoadmapStartDate, isDayInFuture } from '../services/timeService';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/Task.css';

export default function DailyTask() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [task, setTask] = useState(null);
  const [hasRoadmap, setHasRoadmap] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [isAccessible, setIsAccessible] = useState(true);
  const [accessMessage, setAccessMessage] = useState('');

  const displayTaskContent = task ? (
    <>
      {task.goal && <p><strong>Goal:</strong> {task.goal}</p>}
      {task.expectedOutcome && <p><strong>Expected Outcome:</strong> {task.expectedOutcome}</p>}
      {task.project && <p><strong>Project:</strong> {task.project}</p>}
      {task.connection && <p><strong>Connection:</strong> {task.connection}</p>}
    </>
  ) : null;

  useEffect(() => {
    // Check if a specific day was selected from curriculum
    const state = location.state || {};
    if (state.selectedDay) {
      checkDayAccess(state.selectedDay);
      return;
    }

    if (!user?.uid) return;

    const loadTask = async () => {
      const roadmapRef = collection(doc(db, 'users', user.uid), 'roadmap');
      const snap = await getDocs(roadmapRef);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.day - b.day);

      let todayTask = null;
      if (data.length > 0) {
        const serverTime = await getServerTime(user.uid);
        const startDate = await getRoadmapStartDate(user.uid);

        if (startDate) {
          const daysSinceStart = Math.floor((serverTime - startDate) / (1000 * 60 * 60 * 24));
          const todayIndex = Math.min(daysSinceStart, data.length - 1);
          todayTask = data[todayIndex] || data[0];
          setTask(todayTask);
          setHasRoadmap(true);
        } else {
          todayTask = data[0];
          setTask(todayTask);
          setHasRoadmap(true);
        }
      } else {
        setTask(null);
        setHasRoadmap(false);
      }

      const dayToCheck = state.selectedDay?.day || todayTask?.day;
      const completed = dayToCheck ? await hasCompletedTodayQuiz(user.uid, dayToCheck) : false;
      setQuizCompleted(completed);
    };

    loadTask();
  }, [user?.uid, location]);

  const checkDayAccess = async (day) => {
    try {
      const serverTime = await getServerTime(user.uid);
      const startDate = await getRoadmapStartDate(user.uid);

      if (startDate) {
        const inFuture = isDayInFuture(day.day, startDate, serverTime);
        
        if (inFuture) {
          setIsAccessible(false);
          setAccessMessage(`This task will be available on ${day.formattedDate}`);
        } else {
          setIsAccessible(true);
          setAccessMessage('');
        }
      }

      setSelectedDay(day);
      setTask(day);
      setHasRoadmap(true);

      const completedToday = await hasCompletedTodayQuiz(user.uid, day.day);
      setQuizCompleted(completedToday);
    } catch (error) {
      console.error('Error checking day access:', error);
      setSelectedDay(day);
      setTask(day);
      setHasRoadmap(true);
    }
  };

  const complete = async () => {
    // Since quiz completion already updated streak and progress,
    // we just need to show confirmation
    alert('Task marked as completed! Keep up the great work 🔥');
  };

  return (
    <div className="task-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="task-main">
        <section className="task-card">
          <div className="task-header">
            <div>
              <span className="task-status">
                {selectedDay ? `Day ${selectedDay.day} Task` : "Today's Lesson"}
              </span>
              <h1>
                {selectedDay
                  ? `${selectedDay.title} - ${selectedDay.formattedDate || 'Complete this task'}`
                  : 'Complete today\'s task to keep your streak'
                }
              </h1>
            </div>
            <button
              className="start-button"
              type="button"
              disabled={!isAccessible}
              onClick={() => navigate(`/quiz?day=${task.day}`)}
              title={accessMessage || 'Start the quiz for this day'}
            >
              {isAccessible ? 'Start Quiz' : 'Locked'}
            </button>
          </div>

          {accessMessage && (
            <div className="access-message warning">
              <p>{accessMessage}</p>
            </div>
          )}

          {hasRoadmap ? (
            <div className="task-body">
              <p>{displayTaskContent || 'Your next lesson is ready. Click below to complete it and preserve your learning streak.'}</p>
              {quizCompleted ? (
                <button className="complete-button" type="button" onClick={complete}>
                  Mark Completed
                </button>
              ) : (
                <div className="quiz-required-message">
                  <p>You must complete today's quiz to mark this task as done.</p>
                  <button
                    className="start-button"
                    type="button"
                    onClick={() => navigate(`/quiz?day=${task?.day || ''}`)}
                  >
                    Take Quiz First
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="task-body">
              <p>We couldn’t find a roadmap for your account yet. Upload your curriculum roadmap to unlock daily lessons.</p>
              <button className="start-button" type="button" onClick={() => navigate('/upload')}>
                Upload Roadmap
              </button>
            </div>
          )}

          <div className="task-footer">
            <div>
              <h3>Streak focus</h3>
              <p>Keep your streak alive by completing at least one lesson per day.</p>
            </div>
            <div>
              <h3>Next evaluation</h3>
              <p>Today’s task will contribute to your weekly progress score.</p>
            </div>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}

