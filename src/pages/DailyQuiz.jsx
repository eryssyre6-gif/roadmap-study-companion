import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { generateQuestions } from '../services/aiService';
import { markQuizCompleted, hasCompletedTodayQuiz } from '../services/progressService';
import { getServerTime, getRoadmapStartDate, isDayInFuture } from '../services/timeService';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/Quiz.css';

export default function DailyQuiz() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [difficulty, setDifficulty] = useState('medium');
  const [generating, setGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [isAccessible, setIsAccessible] = useState(true);
  const [accessMessage, setAccessMessage] = useState('');
  const [isRandomQuiz, setIsRandomQuiz] = useState(false);

  useEffect(() => {
    const loadQuestions = async () => {
      if (!user?.uid) return;

      setLoading(true);
      setIsAccessible(true);
      setAccessMessage('');

      try {
        const serverTime = await getServerTime(user.uid);
        const startDate = await getRoadmapStartDate(user.uid);

        const urlParams = new URLSearchParams(window.location.search);
        const dayParam = urlParams.get('day');
        const randomMode = urlParams.get('random') === 'true' || !dayParam;
        setIsRandomQuiz(randomMode);
        setSelectedDay(null);

        let selectedDayData = null;
        let contentToUse = '';

        if (dayParam) {
          const dayNum = parseInt(dayParam, 10);

          if (startDate && isDayInFuture(dayNum, startDate, serverTime)) {
            setIsAccessible(false);
            setAccessMessage('This quiz is locked until the scheduled day.');
            return;
          }

          const userDoc = doc(db, 'users', user.uid);
          const roadmapRef = collection(userDoc, 'roadmap');
          const roadmapSnap = await getDocs(roadmapRef);
          const dayData = roadmapSnap.docs.find((doc) => doc.data().day === dayNum);
          if (dayData) {
            selectedDayData = { id: dayData.id, ...dayData.data() };
            setSelectedDay(selectedDayData);
          }
        }

        if (dayParam && selectedDayData) {
          const completedThisDay = await hasCompletedTodayQuiz(user.uid, selectedDayData.day);
          if (completedThisDay) {
            setSubmitted(true);
            return;
          }

          contentToUse = `${selectedDayData.title || selectedDayData.topic || selectedDayData.goal || selectedDayData.expectedOutcome || selectedDayData.connection || selectedDayData.project || selectedDayData.description || selectedDayData.content}`;
        } else {
          // Random practice quiz or generic quiz uses full roadmap content
          const userDoc = doc(db, 'users', user.uid);
          const userSnapshot = await getDoc(userDoc);

          if (userSnapshot.exists()) {
            const userData = userSnapshot.data();
            contentToUse = userData.roadmapContent || '';
          }
        }

        if (contentToUse) {
          setGenerating(true);
          const generatedQuestions = await generateQuestions(contentToUse, difficulty);
          setQuestions(generatedQuestions);
        } else {
          setQuestions([]);
        }
      } catch (error) {
        console.error('Error loading questions:', error);
        setQuestions([]);
      } finally {
        setLoading(false);
        setGenerating(false);
      }
    };

    loadQuestions();
  }, [user?.uid, difficulty]);

  const handleAnswer = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let calculatedScore = 0;

    questions.forEach((question) => {
      const answer = answers[question.id];
      if (!answer) return;

      if (question.type === 'multiple' && answer === question.answer) {
        calculatedScore += 1;
      }
      if (question.type === 'text' && answer.toLowerCase().includes(question.answer.toLowerCase())) {
        calculatedScore += 1;
      }
    });

    setScore(calculatedScore);
    setSubmitted(true);

    // Mark quiz as completed and update progress
    try {
      await markQuizCompleted(user.uid, calculatedScore, questions.length, selectedDay?.day, isRandomQuiz);
    } catch (error) {
      console.error('Error marking quiz completed:', error);
    }
  };

  return (
    <div className="quiz-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="quiz-main">
        {loading ? (
          <section className="quiz-card">
            <div className="loading-spinner">Loading your quiz...</div>
          </section>
        ) : !isAccessible ? (
          <section className="quiz-card">
            <h1 className="quiz-title">Quiz Not Available Yet</h1>
            <p>{accessMessage || 'This quiz will be available when the scheduled day arrives.'}</p>
            <button className="btn btn-primary" onClick={() => window.location.href = '/curriculum'}>
              Back to Curriculum
            </button>
          </section>
        ) : questions.length === 0 ? (
          <section className="quiz-card">
            <h1 className="quiz-title">No Quiz Available</h1>
            <p>Please upload a roadmap first to generate personalized questions.</p>
            <button className="btn btn-primary" onClick={() => window.location.href = '/upload'}>
              Upload Roadmap
            </button>
          </section>
        ) : !submitted ? (
          <section className="quiz-card">
            <div className="quiz-top">
              <button className="back-button" type="button">← Daily Quiz</button>
              <span className="progress-pill">
                Question {Math.min(Object.keys(answers).length + 1, questions.length)} of {questions.length} • {Math.round((Object.keys(answers).length / questions.length) * 100)}% Complete
              </span>
            </div>

            <div className="difficulty-selector">
              <label>Difficulty: </label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} disabled={generating}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              {generating && <span className="generating-text">Generating questions...</span>}
            </div>

            <h1 className="quiz-title">
              {isRandomQuiz
                ? 'Practice Quiz'
                : selectedDay
                  ? `Quiz for ${selectedDay.title}`
                  : 'Test Your Understanding'}
            </h1>

            <form onSubmit={handleSubmit} className="quiz-form">
              {questions.map((question) => (
                <div key={question.id} className="question-card">
                  <h2>{question.id}. {question.prompt}</h2>
                  {question.type === 'multiple' && question.options ? (
                    <div className="options-list">
                      {question.options.map((option) => (
                        <label key={option} className={`option-button ${answers[question.id] === option ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            value={option}
                            checked={answers[question.id] === option}
                            onChange={() => handleAnswer(question.id, option)}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      className="open-answer"
                      placeholder="Type your explanation here..."
                      value={answers[question.id] || ''}
                      onChange={(e) => handleAnswer(question.id, e.target.value)}
                      rows={4}
                    />
                  )}
                </div>
              ))}

              <button type="submit" className="quiz-submit">Submit Answers →</button>
            </form>
          </section>
        ) : (
          <section className="quiz-result-card">
            <div className="result-badge">{score}/{questions.length}</div>
            {score >= questions.length * 0.8 ? (
              <>
                <h1>Excellent work!</h1>
                <p>You have a strong grasp of today's concepts. Keep up the momentum!</p>
              </>
            ) : score >= questions.length * 0.6 ? (
              <>
                <h1>Good effort!</h1>
                <p>You're on the right track. Review the key concepts to strengthen your understanding.</p>
              </>
            ) : score >= questions.length * 0.4 ? (
              <>
                <h1>Keep practicing!</h1>
                <p>You've got the basics down. More practice will solidify these concepts.</p>
              </>
            ) : (
              <>
                <h1>Try again!</h1>
                <p>Review today's material and attempt the quiz again to improve your score.</p>
              </>
            )}

            <div className="result-tags">
              <span>Knowledge Check</span>
              <span>+{score * 10} XP</span>
              {!isRandomQuiz && <span>Streak Maintained</span>}
              {isRandomQuiz && <span>Practice Mode</span>}
            </div>

            <div className="result-actions">
              <button className="btn-secondary">View Detailed Breakdown</button>
            </div>

            <div className="result-footer">
              {!isRandomQuiz ? (
                <>
                  <div className="recommendation-card">
                    <span className="recommendation-label">Recommended</span>
                    <h3>Continue Learning</h3>
                    <p>Practice more with similar topics</p>
                  </div>
                  <div className="recommendation-card">
                    <span className="recommendation-label">Next</span>
                    <h3>Daily Task</h3>
                    <p>Move on to tomorrow's lesson</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="recommendation-card">
                    <span className="recommendation-label">Tip</span>
                    <h3>Back to Curriculum</h3>
                    <p>Return to see your roadmap and daily tasks</p>
                  </div>
                  <div className="recommendation-card">
                    <span className="recommendation-label">Note</span>
                    <h3>Practice Mode</h3>
                    <p>Practice quizzes don't affect your progress</p>
                  </div>
                </>
              )}
            </div>
          </section>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
