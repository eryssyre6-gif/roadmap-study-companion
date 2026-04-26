import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import UploadRoadmap from "./pages/UploadRoadmap";
import DailyTask from "./pages/DailyTask";
import Curriculum from "./pages/Curriculum";
import DailyQuiz from "./pages/DailyQuiz";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import History from "./pages/History";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/curriculum" element={<ProtectedRoute><Curriculum /></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute><UploadRoadmap /></ProtectedRoute>} />
          <Route path="/roadmap" element={<ProtectedRoute><UploadRoadmap /></ProtectedRoute>} />
          <Route path="/task" element={<ProtectedRoute><DailyTask /></ProtectedRoute>} />
          <Route path="/quiz" element={<ProtectedRoute><DailyQuiz /></ProtectedRoute>} />
          <Route path="/questions" element={<ProtectedRoute><DailyQuiz /></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
          <Route path="/project/:id" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;