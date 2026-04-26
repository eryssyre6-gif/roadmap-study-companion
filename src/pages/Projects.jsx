import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { collection, doc, getDocs } from 'firebase/firestore';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/Projects.css';

const projectsData = {
  beginner: [
    {
      id: 1,
      title: 'Sales Data Analysis',
      description: 'Analyze quarterly sales data to identify trends and top-performing regions.',
      difficulty: 'Beginner',
      duration: '2 hours',
      skills: ['Excel', 'Data Sorting', 'Pivot Tables'],
      dataset: 'CSV',
    },
    {
      id: 2,
      title: 'Customer Demographics',
      description: 'Explore customer data and create visualizations for demographic patterns.',
      difficulty: 'Beginner',
      duration: '1.5 hours',
      skills: ['Excel', 'Charts', 'Filtering'],
      dataset: 'CSV',
    },
    {
      id: 3,
      title: 'Product Performance',
      description: 'Review product metrics and compare performance across categories.',
      difficulty: 'Beginner',
      duration: '1 hour',
      skills: ['Excel Formulas', 'Conditional Formatting'],
      dataset: 'Excel',
    },
  ],
  intermediate: [
    {
      id: 4,
      title: 'Website Traffic Analysis',
      description: 'Analyze web analytics data using Python and create actionable insights.',
      difficulty: 'Intermediate',
      duration: '3 hours',
      skills: ['Python', 'Pandas', 'Matplotlib'],
      dataset: 'JSON/CSV',
    },
    {
      id: 5,
      title: 'Employee Retention Study',
      description: 'Investigate factors affecting employee retention using statistical analysis.',
      difficulty: 'Intermediate',
      duration: '2.5 hours',
      skills: ['Python', 'Data Cleaning', 'Statistical Analysis'],
      dataset: 'CSV',
    },
    {
      id: 6,
      title: 'Marketing Campaign ROI',
      description: 'Calculate and visualize return on investment for different campaigns.',
      difficulty: 'Intermediate',
      duration: '2 hours',
      skills: ['Python', 'Data Visualization', 'Calculations'],
      dataset: 'Excel/CSV',
    },
  ],
  advanced: [
    {
      id: 7,
      title: 'Predictive Sales Forecasting',
      description: 'Build a machine learning model to forecast future sales trends.',
      difficulty: 'Advanced',
      duration: '4 hours',
      skills: ['Python', 'Machine Learning', 'Data Preprocessing'],
      dataset: 'Large CSV',
    },
    {
      id: 8,
      title: 'Customer Segmentation',
      description: 'Use clustering algorithms to segment customers and identify target groups.',
      difficulty: 'Advanced',
      duration: '3.5 hours',
      skills: ['Python', 'Scikit-learn', 'Data Analysis'],
      dataset: 'CSV',
    },
    {
      id: 9,
      title: 'Financial Fraud Detection',
      description: 'Build a classification model to detect fraudulent transactions.',
      difficulty: 'Advanced',
      duration: '4.5 hours',
      skills: ['Python', 'ML Algorithms', 'Feature Engineering'],
      dataset: 'Large Dataset',
    },
  ],
};

export default function Projects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDifficulty, setSelectedDifficulty] = useState('beginner');
  const [userProjects, setUserProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProjects = async () => {
      if (!user?.uid) return;

      setLoading(true);
      try {
        const userDoc = doc(db, 'users', user.uid);
        const snapshot = await getDocs(collection(userDoc, 'projects'));
        const loaded = snapshot.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() }));
        setUserProjects(loaded);
      } catch (error) {
        console.error('Failed to load projects:', error);
        setUserProjects([]);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [user?.uid]);

  const activeProjects = userProjects.length > 0 ? userProjects : projectsData[selectedDifficulty] || [];
  const filteredProjects = activeProjects.filter((project) => project.difficulty.toLowerCase() === selectedDifficulty);

  const handleProjectClick = (project) => {
    navigate(`/project/${project.id}`, { state: { project } });
  };

  return (
    <div className="projects-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="projects-main">
        <section className="projects-hero">
          <div>
            <p className="hero-subtitle">Build your portfolio</p>
            <h1 className="hero-title">Real-World Data Projects</h1>
            <p className="hero-description">Apply your skills to challenging datasets and build projects for your portfolio.</p>
          </div>
        </section>

        <section className="difficulty-filter">
          <h2>Filter by Difficulty</h2>
          <div className="difficulty-tabs">
            <button
              className={`difficulty-tab ${selectedDifficulty === 'beginner' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('beginner')}
            >
              Beginner
            </button>
            <button
              className={`difficulty-tab ${selectedDifficulty === 'intermediate' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('intermediate')}
            >
              Intermediate
            </button>
            <button
              className={`difficulty-tab ${selectedDifficulty === 'advanced' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('advanced')}
            >
              Advanced
            </button>
          </div>
        </section>

        <section className="projects-grid">
          {loading ? (
            <div className="project-loading">Loading project suggestions...</div>
          ) : filteredProjects.length === 0 ? (
            <div className="project-loading">No projects found for this difficulty level yet.</div>
          ) : (
            filteredProjects.map((project) => (
              <div key={project.id} className="project-card">
                <div className="project-header">
                  <span className="difficulty-badge">{project.difficulty}</span>
                  <span className="duration-badge">⏱ {project.duration}</span>
                  {project.source && (
                    <span className="source-badge">Generated from roadmap</span>
                  )}
                </div>

                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">{project.description}</p>

                <div className="skills-section">
                  <h4>Skills You'll Use</h4>
                  <div className="skills-list">
                    {project.skills.map((skill) => (
                      <span key={skill} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="project-meta">
                  <span className="dataset-type">📊 {project.dataset}</span>
                </div>

                <button className="project-start-btn" onClick={() => handleProjectClick(project)}>
                  Start Project →
                </button>
              </div>
            ))
          )}
        </section>

        <section className="projects-cta">
          <h2>Ready to Build Your Portfolio?</h2>
          <p>
            Complete projects to strengthen your skills and create work samples that impress employers. Start with Beginner
            projects and progress to Advanced challenges.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/curriculum')}>
            Back to Learning Path
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
