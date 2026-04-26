import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { collection, addDoc, doc, deleteDoc, getDocs, setDoc, getDoc } from 'firebase/firestore';
import { parseRoadmap } from '../services/docxParser';
import { generateProjectsFromRoadmap } from '../services/aiService';
import DashboardHeader from '../components/DashboardHeader';
import BottomNav from '../components/BottomNav';
import '../styles/UploadRoadmap.css';

export default function UploadRoadmap() {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Upload your curriculum file to generate a roadmap.');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedDays, setExtractedDays] = useState([]);
  const [showDocumentManager, setShowDocumentManager] = useState(false);
  const [currentRoadmap, setCurrentRoadmap] = useState(null);

  const uploadRoadmap = async (file) => {
    if (!file || !user?.uid) return;

    setIsProcessing(true);
    setStatusMessage('Processing document...');

    try {
      const { roadmap, roadmapStartDate } = await parseRoadmap(file);

      // Store roadmap content for AI quiz generation
      const userDocRef = doc(db, 'users', user.uid);
      const roadmapText = roadmap.map((day) => day.content).join('\n\n');

      // Clear any previous roadmap documents before saving the new roadmap.
      const existingRoadmapDocs = await getDocs(collection(userDocRef, 'roadmap'));
      for (const existingDoc of existingRoadmapDocs.docs) {
        await deleteDoc(existingDoc.ref);
      }

      for (const day of roadmap) {
        await addDoc(collection(userDocRef, 'roadmap'), {
          day: day.day,
          title: day.title,
          topic: day.topic,
          goal: day.goal,
          expectedOutcome: day.expectedOutcome,
          connection: day.connection,
          project: day.project,
          summary: day.summary,
          description: day.description,
          content: day.content,
          date: day.date ? day.date : null,
          uploadedAt: new Date(),
          fileName: file.name
        });
      }

      const generatedProjects = await generateProjectsFromRoadmap(roadmapText);
      const existingProjectDocs = await getDocs(collection(userDocRef, 'projects'));
      for (const existingProject of existingProjectDocs.docs) {
        await deleteDoc(existingProject.ref);
      }

      for (const project of generatedProjects) {
        await addDoc(collection(userDocRef, 'projects'), {
          title: project.title,
          description: project.description,
          difficulty: project.difficulty,
          duration: project.duration,
          skills: project.skills,
          dataset: project.dataset,
          source: 'AI roadmap recommendation',
          createdAt: new Date()
        });
      }

      // Also store in user document for easy access
      const userDoc = doc(db, 'users', user.uid);
      const currentWeek = Math.floor(new Date().getTime() / (7 * 24 * 60 * 60 * 1000));
      await setDoc(userDoc, {
        roadmapContent: roadmapText,
        roadmapDays: roadmap.length,
        totalGoals: 7,
        completed: 0,
        completedDays: [],
        weeklyStats: [false, false, false, false, false, false, false],
        lastWeekReset: currentWeek,
        lastUpload: new Date(),
        roadmapStartDate: roadmapStartDate || new Date(),
      }, { merge: true });

      setExtractedDays(roadmap.slice(0, 7));
      setUploadedFile({ name: file.name, size: (file.size / 1024 / 1024).toFixed(2) });
      setStatusMessage('Roadmap loaded successfully. The first seven days have been extracted and previewed below.');
    } catch (error) {
      setStatusMessage('Unable to process the document. Make sure it is a valid DOCX file.');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    await uploadRoadmap(file);
  };

  // Load current roadmap data
  useEffect(() => {
    const loadCurrentRoadmap = async () => {
      if (!user?.uid) return;

      try {
        const userDoc = doc(db, 'users', user.uid);
        const userSnapshot = await getDoc(userDoc);

        if (userSnapshot.exists()) {
          const userData = userSnapshot.data();
          if (userData.roadmapContent) {
            setCurrentRoadmap({
              content: userData.roadmapContent,
              days: userData.roadmapDays || 0,
              uploadDate: userData.lastUpload?.toDate() || null,
              startDate: userData.roadmapStartDate?.toDate() || null
            });
            setStatusMessage(`Roadmap loaded (${userData.roadmapDays || 0} days). You can view, update, or delete it below.`);
          }
        }
      } catch (error) {
        console.error('Error loading current roadmap:', error);
      }
    };

    loadCurrentRoadmap();
  }, [user?.uid]);

  // Document management functions
  const handleViewDocument = () => {
    setShowDocumentManager(!showDocumentManager);
  };

  const handleDeleteDocument = async () => {
    if (!user?.uid || !window.confirm('Are you sure you want to delete your current roadmap? This action cannot be undone.')) {
      return;
    }

    try {
      setIsProcessing(true);
      setStatusMessage('Deleting roadmap...');

      // Delete all roadmap documents
      const userDoc = doc(db, 'users', user.uid);
      const roadmapRef = collection(userDoc, 'roadmap');
      const roadmapSnap = await getDocs(roadmapRef);

      const deletePromises = roadmapSnap.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);

      // Clear user document roadmap data
      await setDoc(userDoc, {
        roadmapContent: null,
        roadmapDays: 0,
        totalGoals: 0,
        completed: 0,
        completedDays: [],
        weeklyStats: [false, false, false, false, false, false, false],
        lastUpload: null,
        roadmapStartDate: null,
      }, { merge: true });

      setCurrentRoadmap(null);
      setUploadedFile(null);
      setExtractedDays([]);
      setShowDocumentManager(false);
      setStatusMessage('Roadmap deleted successfully. Upload a new document to get started.');
    } catch (error) {
      setStatusMessage('Error deleting roadmap. Please try again.');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateDocument = () => {
    // Trigger file input click
    document.getElementById('file-input').click();
  };

  return (
    <div className="upload-page page-with-bottom-nav">
      <DashboardHeader userName={user?.name?.split(' ')[0] || 'Analyst'} />

      <main className="upload-main">
        <section className="upload-banner">
          <h1>Upload Roadmap</h1>
          <p>The system will extract your daily learning plan from your existing curriculum documents.</p>
        </section>

        <section className="upload-dropzone">
          <div className="upload-dropzone-icon">⇪</div>
          <p>Drag and drop document here or click to browse from your computer</p>
          <label className="upload-button">
            Upload DOCX
            <input id="file-input" type="file" accept=".docx" onChange={handleFileChange} hidden />
          </label>
        </section>

        <section className="upload-status">
          <div className="status-card">
            <div className="status-header">
              <div className="status-dot" />
              <strong>Status</strong>
            </div>
            <p>{statusMessage}</p>
            {isProcessing && (
              <div className="progress-bar">
                <div className="progress-fill" />
              </div>
            )}
          </div>

          {uploadedFile && (
            <div className="file-card">
              <div>
                <span>{uploadedFile.name}</span>
                <p>{uploadedFile.size} MB • Ready</p>
              </div>
              <div className="file-actions">
                <button type="button" onClick={handleViewDocument} className="view-btn">
                  {showDocumentManager ? 'Hide' : 'View'}
                </button>
                <button type="button" onClick={handleUpdateDocument} className="update-btn">
                  Update
                </button>
                <button type="button" onClick={handleDeleteDocument} className="delete-btn" disabled={isProcessing}>
                  Delete
                </button>
              </div>
            </div>
          )}

          {currentRoadmap && !uploadedFile && (
            <div className="file-card">
              <div>
                <span>Current Roadmap</span>
                <p>{currentRoadmap.days} days • Uploaded {currentRoadmap.uploadDate ? currentRoadmap.uploadDate.toLocaleDateString() : 'Unknown date'}</p>
              </div>
              <div className="file-actions">
                <button type="button" onClick={handleViewDocument} className="view-btn">
                  {showDocumentManager ? 'Hide' : 'View'}
                </button>
                <button type="button" onClick={handleUpdateDocument} className="update-btn">
                  Update
                </button>
                <button type="button" onClick={handleDeleteDocument} className="delete-btn" disabled={isProcessing}>
                  Delete
                </button>
              </div>
            </div>
          )}

          {extractedDays.length > 0 && (
            <section className="roadmap-preview-section">
              <div className="roadmap-preview-header">
                <h3>Roadmap Preview</h3>
                <p>The first seven days are shown here with extracted goals and objectives.</p>
              </div>
              <div className="roadmap-preview-grid">
                {extractedDays.map((day) => (
                  <div key={day.day} className="roadmap-preview-card">
                    <div className="roadmap-preview-title">
                      <div className="day-number">Day {day.day}</div>
                      <div>{day.title}</div>
                    </div>
                    {day.goal && (
                      <div className="roadmap-preview-goal">
                        <strong>Goal</strong>
                        <p>{day.goal}</p>
                      </div>
                    )}
                    {day.expectedOutcome && (
                      <div className="roadmap-preview-objectives">
                        <strong>Expected Outcome</strong>
                        <p>{day.expectedOutcome}</p>
                      </div>
                    )}
                    {day.project && (
                      <div className="roadmap-preview-project">
                        <strong>Project</strong>
                        <p>{day.project}</p>
                      </div>
                    )}
                    {!day.goal && !day.expectedOutcome && !day.project && (
                      <div className="roadmap-preview-body">
                        <p>{day.description || day.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {showDocumentManager && currentRoadmap && (
            <section className="document-manager-section">
              <div className="document-manager-header">
                <h3>Document Manager</h3>
                <p>View and manage your uploaded roadmap content</p>
              </div>
              <div className="document-content">
                <div className="document-info">
                  <div className="info-item">
                    <strong>Total Days:</strong> {currentRoadmap.days}
                  </div>
                  <div className="info-item">
                    <strong>Upload Date:</strong> {currentRoadmap.uploadDate ? currentRoadmap.uploadDate.toLocaleDateString() : 'Unknown'}
                  </div>
                  <div className="info-item">
                    <strong>Start Date:</strong> {currentRoadmap.startDate ? currentRoadmap.startDate.toLocaleDateString() : 'Not set'}
                  </div>
                </div>
                <div className="document-preview">
                  <h4>Roadmap Content Preview</h4>
                  <div className="content-preview">
                    {currentRoadmap.content ? (
                      <pre>{currentRoadmap.content.substring(0, 1000)}{currentRoadmap.content.length > 1000 ? '...' : ''}</pre>
                    ) : (
                      <p>No content available</p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="insight-card">
            <h3>Precision Content Mapping</h3>
            <p>AI-driven extraction identifies key modules and timeframes automatically.</p>
          </div>

          <div className="insight-card">
            <h3>Weekly Milestones</h3>
            <p>Dates are mapped to your personal schedule and skill requirements are automatically highlighted.</p>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
} 