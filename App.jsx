import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Career from './pages/Career';
import Resume from './pages/Resume';
import Interview from './pages/Interview';
import InterviewHistory from './pages/InterviewHistory';
import Jobs from './pages/Jobs';
import Roadmap from './pages/Roadmap';
import Skills from './pages/Skills';

import './App.css';

function Home() {
  return (
    <div className="home-page">
      <nav className="navbar">
        <h2>SkillTrack <span>AI</span></h2>

        <div>
          <Link to="/login">Login</Link>
          <Link to="/signup">Get Started</Link>
        </div>
      </nav>

      <section className="hero">
        <h1>Build Your Career with <span>SkillTrack AI</span></h1>
        <p>
          Your intelligent career companion for skill development,
          resume analysis, interview preparation and job tracking.
        </p>
        <Link to="/signup" className="hero-button">
          Get Started →
        </Link>
      </section>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  return token ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />

        <Route
          path="/career"
          element={<ProtectedRoute><Career /></ProtectedRoute>}
        />

        <Route
          path="/resume"
          element={<ProtectedRoute><Resume /></ProtectedRoute>}
        />

        <Route
          path="/interview"
          element={<ProtectedRoute><Interview /></ProtectedRoute>}
        />

        <Route
          path="/interview-history"
          element={<ProtectedRoute><InterviewHistory /></ProtectedRoute>}
        />

        <Route
          path="/jobs"
          element={<ProtectedRoute><Jobs /></ProtectedRoute>}
        />

        <Route
          path="/roadmap"
          element={<ProtectedRoute><Roadmap /></ProtectedRoute>}
        />

        <Route
          path="/skills"
          element={<ProtectedRoute><Skills /></ProtectedRoute>}
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;