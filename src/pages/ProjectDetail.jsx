import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/ProjectDetail.css';

export default function ProjectDetail() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const project = location.state?.project;

  if (!project) {
    return (
      <div className="project-detail-page page-with-bottom-nav">
        <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />
        <main className="project-detail-main">
          <div className="error-message">
            <h2>Project Not Found</h2>
            <p>The project you're looking for doesn't exist or has been removed.</p>
            <button className="btn btn-primary" onClick={() => navigate('/projects')}>
              Back to Projects
            </button>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  const handleStartProject = () => {
    // For now, just show an alert. In a real app, this could open external resources,
    // download datasets, or start an interactive project environment
    alert(`Starting project: ${project.title}\n\nIn a real application, this would:\n• Download the dataset\n• Open a coding environment\n• Provide step-by-step guidance\n\nFor now, use this as inspiration for your own implementation!`);
  };

  return (
    <div className="project-detail-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="project-detail-main">
        <section className="project-hero">
          <div className="project-meta">
            <span className={`difficulty-badge ${project.difficulty.toLowerCase()}`}>
              {project.difficulty}
            </span>
            <span className="duration-badge">⏱ {project.duration}</span>
            {project.source && (
              <span className="source-badge">Generated from roadmap</span>
            )}
          </div>
          <h1 className="project-title">{project.title}</h1>
          <p className="project-description">{project.description}</p>
        </section>

        <section className="project-details">
          <div className="detail-card">
            <h3>Skills You'll Practice</h3>
            <div className="skills-grid">
              {project.skills.map((skill) => (
                <span key={skill} className="skill-chip">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="detail-card">
            <h3>Dataset Information</h3>
            <div className="dataset-info">
              <div className="dataset-type">
                <strong>Type:</strong> {project.dataset}
              </div>
              <div className="dataset-note">
                <strong>Note:</strong> Dataset will be provided when you start the project
              </div>
            </div>
          </div>

          <div className="detail-card">
            <h3>Project Overview</h3>
            <div className="project-overview">
              <p>This project will help you apply real-world data analysis techniques. You'll work with actual datasets and create meaningful insights that could be used in a professional setting.</p>
              <ul>
                <li>Analyze the provided dataset</li>
                <li>Apply appropriate data cleaning techniques</li>
                <li>Create visualizations to communicate findings</li>
                <li>Draw actionable insights from your analysis</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="project-actions">
          <button className="btn btn-primary" onClick={handleStartProject}>
            Start This Project
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/projects')}>
            View All Projects
          </button>
        </section>

        <section className="project-tips">
          <h3>💡 Tips for Success</h3>
          <div className="tips-grid">
            <div className="tip-card">
              <h4>Plan Your Approach</h4>
              <p>Before diving into the data, think about what questions you want to answer and what insights would be valuable.</p>
            </div>
            <div className="tip-card">
              <h4>Document Your Process</h4>
              <p>Keep track of your steps, decisions, and findings. This builds your analytical thinking skills.</p>
            </div>
            <div className="tip-card">
              <h4>Focus on Insights</h4>
              <p>Don't just show numbers – explain what they mean and why they matter.</p>
            </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}